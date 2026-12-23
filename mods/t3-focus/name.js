// What a terminal is on, one rule for Focus cards, the agents list, tabs and pane headers:
// its Pi session, then (agents only) a tab someone named, then a telling terminal title,
// else a zero-LLM folder/branch fallback, else the program name.
import { terminals, spaces, panes, home } from "herdr";

const clean = (s) => (s ?? "").replace(/^[^\p{L}\p{N}]+/u, "").trim();

function folderLabel(cwd) {
  if (!cwd) return "";
  const h = typeof home === "function" ? home() : "";
  if (h && cwd === h) return "~";
  const trimmed = cwd.replace(/\/+$/, "");
  return trimmed.split("/").filter(Boolean).at(-1) || trimmed;
}

// Snapshot once per render; the returned function takes an agent or a pane (status set = an agent).
export function namer() {
  const term = new Map(terminals().map((k) => [k.address, k]));
  const spaceList = spaces();
  const tabs = new Map(spaceList.flatMap((s) => s.tabs.map((c) => [c.id, c])));
  const paneList = typeof panes === "function" ? panes() : [];
  const byPane = new Map(paneList.map((p) => [p.pane, p]));
  const byTerm = new Map(paneList.filter((p) => p.terminal).map((p) => [p.terminal, p]));
  const bySpace = new Map(spaceList.map((s) => [s.id, s]));

  return (x) => {
    const address = x.address ?? x.terminal;
    const tab = tabs.get(x.tab);
    const live = clean(x.title);
    const telling = live && live !== x.program?.name && live.toLowerCase() !== x.program?.key
      && !/^[~/]|^[A-Za-z]:\\/.test(live) && !live.includes("@");
    const labels = term.get(address)?.labels;
    const explicit = labels?.["herdr.alias"]
      || labels?.["pi.session"]
      || (x.status != null && tab?.named && tab.name)
      || (telling && live);
    if (explicit) return explicit;

    const p = byPane.get(x.pane) ?? byTerm.get(address);
    const sp = bySpace.get(x.space);
    const dir = folderLabel(x.cwd ?? p?.cwd ?? sp?.folder);
    const branch = x.branch ?? p?.branch ?? sp?.branch;
    const prog = x.program?.name;

    if (dir && branch && branch !== dir) {
      return x.program?.shell ? `${dir} · ${branch}` : `${prog ? `${prog} · ` : ""}${dir} (${branch})`;
    }
    if (dir) {
      return prog ? `${prog} · ${dir}` : dir;
    }
    return prog || address || "shell";
  };
}
