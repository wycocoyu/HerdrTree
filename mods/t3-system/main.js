// This computer's CPU, memory, GPU use and local Magpie cached GPT/Devin quotas.
// Reads `magpie statusline codex devin` (gateway cache only, ~28ms, never polls vendors directly).
import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import { exec, theme, setShared, run, checking } from "herdr";

export const MIN_FREE = 15;
const POLL = 5000;
const QUOTA_POLL = 30000;
const PROVIDER_MAP = { codex: { id: "gpt", label: "GPT" }, devin: { id: "devin", label: "Devin" } };

// top's second sample (the first counts since boot), macOS's own free-memory figure (what memory pressure is
// judged by, counting cache it can drop), and the GPU's utilization. Each is null when its command gives nothing.
export function parse(top, pressure, gpu) {
  const idle = [...(top ?? "").matchAll(/([\d.]+)% idle/g)].pop()?.[1];
  const free = /free percentage: (\d+)%/.exec(pressure ?? "")?.[1];
  const busy = /"Device Utilization %"=(\d+)/.exec(gpu ?? "")?.[1];
  return {
    cpu: idle === undefined ? null : Math.max(0, 100 - Number(idle)),
    free: free === undefined ? null : Number(free),
    gpu: busy === undefined ? null : Number(busy),
  };
}

// Parse `magpie statusline codex devin` into anonymized provider windows with remaining %.
export function parseQuotas(output) {
  const picked = new Map();
  for (const raw of (output ?? "").split("|")) {
    const part = raw.trim();
    if (!part) continue;
    const key = part.split(/\s+/)[0]?.toLowerCase();
    const meta = PROVIDER_MAP[key];
    if (!meta) continue;
    const windows = [];
    for (const m of part.matchAll(/\b(\d+[hd])\s+(\d+(?:\.\d+)?)%/g)) {
      const used = Math.max(0, Math.min(100, Math.round(Number(m[2]))));
      windows.push({ win: m[1], used, remaining: 100 - used });
    }
    if (!windows.length) continue;
    const starred = part.includes("*");
    const prev = picked.get(meta.id);
    if (!prev || (!prev.starred && starred)) {
      picked.set(meta.id, { id: meta.id, label: meta.label, windows, starred });
    }
  }
  return ["gpt", "devin"]
    .map((id) => picked.get(id))
    .filter(Boolean)
    .map(({ id, label, windows }) => ({ id, label, windows }));
}

const out = (cmd, args) => exec(cmd, args, { timeout: 3000 }).then((r) => (r.code === 0 ? r.stdout : null), () => null);

export default class System extends View {
  init(_props, cx) {
    this.load = { cpu: null, free: null, gpu: null };
    this.quotas = [];
    this.busy = false;
    this.quotaBusy = false;
    this.systemPx = null;
    if (typeof checking === "function" && checking()) return;
    this.read(cx);
    this.readQuotas(cx);
    cx.timer.every(POLL, (cx) => this.read(cx));
    cx.timer.every(QUOTA_POLL, (cx) => this.readQuotas(cx));
  }

  read(cx) {
    if (this.busy) return;
    this.busy = true;
    cx.spawn(async (cx) => {
      const [top, pressure, gpu] = await Promise.all([
        out("top", ["-l", "2", "-n", "0", "-s", "1"]),
        out("memory_pressure", ["-Q"]),
        out("ioreg", ["-r", "-d", "1", "-c", "IOAccelerator"]),
      ]);
      this.busy = false;
      this.load = parse(top, pressure, gpu);
      const { free } = this.load;
      setShared("system.load", { free, low: free !== null && free < MIN_FREE, min: MIN_FREE, at: Date.now() });
      cx.notify();
    });
  }

  readQuotas(cx) {
    if (this.quotaBusy) return;
    this.quotaBusy = true;
    cx.spawn(async (cx) => {
      const raw = await out("magpie", ["statusline", "codex", "devin"]);
      this.quotaBusy = false;
      this.quotas = parseQuotas(raw);
      cx.notify();
    });
  }

  syncHeight() {
    const nextPx = this.quotas.length > 0 ? 48 : 28;
    if (this.systemPx === nextPx) return;
    this.systemPx = nextPx;
    if (typeof run === "function" && !(typeof checking === "function" && checking())) {
      run("layout.resize", { id: "system", px: nextPx });
    }
  }

  render() {
    this.syncHeight();
    const t = theme(), { cpu, free, gpu } = this.load, low = free !== null && free < MIN_FREE;
    const stat = (id, label, used, alarm) => h_flex().id(id).gap(4).items_center()
      .accessibility_label(`${label} ${used === null ? "unknown" : `${Math.round(used)}% used`}`)
      .child(div().text_color(alarm ? t.blocked : t.dim).child(label))
      .child(div().text_color(alarm ? t.blocked : used >= 80 ? t.ansi3 : t.muted).child(used === null ? "–" : `${Math.round(used)}%`));
    const quotaNode = (q) => {
      const minRem = Math.min(...q.windows.map((w) => w.remaining));
      const valColor = minRem <= 10 ? t.blocked : minRem <= 25 ? t.ansi3 : t.muted;
      const summary = q.windows.map((w) => `${w.win} ${w.remaining}%`).join(" · ");
      return h_flex().id(`quota-${q.id}`).gap(4).items_center()
        .accessibility_label(`${q.label} remaining ${summary}`)
        .child(div().text_color(t.dim).child(q.label))
        .child(div().text_color(valColor).child(summary));
    };
    const quotaTip = this.quotas
      .map((q) => `${q.label} 剩余 ${q.windows.map((w) => `${w.win} ${w.remaining}%`).join(" / ")}`)
      .join(" · ");

    return v_flex().id("system").size_full().pl(16).pr(12).justify_center().bg(t.chrome).text_size(11)
      .when(low, (el) => el.tooltip(`Only ${free}% of memory is free. New agents wait until ${MIN_FREE}% is.`))
      .child(h_flex().id("system-hw").h(22).gap(14).items_center()
        .child(stat("system-cpu", "CPU", cpu, false))
        .child(stat("system-mem", "Mem", free === null ? null : 100 - free, low))
        .when(gpu !== null, (el) => el.child(stat("system-gpu", "GPU", gpu, false))))
      .when(this.quotas.length > 0, (el) => el.child(h_flex().id("system-quotas").h(20).gap(12).items_center()
        .tooltip(quotaTip)
        .children(this.quotas.map(quotaNode))));
  }
}
