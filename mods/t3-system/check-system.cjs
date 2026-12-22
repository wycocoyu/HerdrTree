// node --test check-system.cjs (from the installed copy: it loads ../t3-new-menu too)
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

const strip = (src) => src.replace(/^import .*;\r?\n/gm, "").replace(/^export (const|function|async function) /gm, "$1 ")
  .replace("export default class", "globalThis.Mod = class");

function load(files, env) {
  const context = vm.createContext({ View: class {}, ...env });
  vm.runInContext(files.map((f) => strip(fs.readFileSync(path.join(__dirname, f), "utf8"))).join("\n"), context);
  return context;
}

test("reads top's last sample, macOS free memory and GPU use", () => {
  const { parse } = load(["main.js"], { Date });
  const top = "CPU usage: 3.1% user, 2.0% sys, 94.9% idle\nCPU usage: 40.58% user, 39.5% sys, 20.35% idle\n";
  const mem = "The system has 25769803776 (1572864 pages with a page size of 16384).\nSystem-wide memory free percentage: 33%\n";
  const gpu = '"PerformanceStatistics" = {"Device Utilization %"=23,"In use system memory"=1825914880}';
  assert.equal(JSON.stringify(parse(top, mem, gpu)), JSON.stringify({ cpu: 100 - 20.35, free: 33, gpu: 23 }));
  assert.equal(JSON.stringify(parse(null, "", null)), JSON.stringify({ cpu: null, free: null, gpu: null }));
});

function menu(reading) {
  const f = { runs: [], notes: [] };
  const env = {
    closeOverlay() {}, props: () => ({}), layout: () => null, home: () => "/h",
    shared: (k) => (k === "system.load" ? reading : null),
    notify: (n) => f.notes.push(n), run: (name, args) => f.runs.push([name, args]),
    pickFolder: async () => null, Date,
  };
  const c = loadMenu(env);
  return { f, m: Object.assign(Object.create(c.Mod.prototype), { target: { id: "s1", machine: null } }) };
}
const loadMenu = (env) => load(["../t3-new-menu/space-icon.js", "../t3-new-menu/accounts.js", "../t3-new-menu/main.js"], env);
const claude = { key: "claude", name: "Claude Code", run: ["claude"] };

test("the New menu won't start an agent here while memory is low", () => {
  const { f, m } = menu({ free: 9, low: true, min: 15, at: Date.now() });
  m.start(claude);
  assert.equal(f.runs.length, 0);
  assert.match(f.notes[0].body, /9% of memory is free/);
  m.start(null);
  assert.equal(f.runs[0][0], "tab.new", "a plain terminal still starts");
});

test("it starts agents when memory is fine, the reading is stale, or the agent runs on another machine", () => {
  for (const [load, machine] of [[{ free: 40, low: false, at: Date.now() }, null], [{ free: 9, low: true, at: Date.now() - 60000 }, null],
    [{ free: 9, low: true, at: Date.now() }, "box"], [null, null]]) {
    const { f, m } = menu(load);
    m.target.machine = machine;
    m.start(claude);
    assert.equal(f.runs.at(-1)?.[0], "tab.new");
    assert.equal(f.notes.length, 0);
  }
});

test("parseQuotas parses GPT (codex) and Devin windows without leaking account emails", () => {
  const { parseQuotas } = load(["main.js"], { Date });
  const raw = "codex user1@example.com 7d 21% | codex active@example.com* 5h 10% 7d 15% | devin dev@example.com* 1d 22% 7d 31%";
  const parsed = parseQuotas(raw);
  assert.equal(JSON.stringify(parsed), JSON.stringify([
    { id: "gpt", label: "GPT", windows: [{ win: "5h", used: 10, remaining: 90 }, { win: "7d", used: 15, remaining: 85 }] },
    { id: "devin", label: "Devin", windows: [{ win: "1d", used: 22, remaining: 78 }, { win: "7d", used: 31, remaining: 69 }] },
  ]));
  assert.ok(!JSON.stringify(parsed).includes("@"));
  assert.equal(JSON.stringify(parseQuotas("")), "[]");
});

test("System renders anonymized quota row and resizes height only on transition", () => {
  const calls = [];
  const el = () => {
    const node = { items: [], style: {} };
    const proxy = new Proxy(node, {
      get(t, k) {
        if (k in t) return t[k];
        return (...args) => {
          if (k === "when") { if (args[0]) args[1](proxy); }
          else if (k === "child") node.items.push(args[0]);
          else if (k === "children") node.items.push(...args[0]);
          else if (k === "id") node.key = args[0];
          else node.style[k] = args.length === 1 ? args[0] : args;
          return proxy;
        };
      },
    });
    return proxy;
  };
  const { Mod, parseQuotas } = load(["main.js"], {
    Date,
    div: el, h_flex: el, v_flex: el,
    theme: () => ({ dim: "#1", muted: "#2", blocked: "#3", ansi3: "#4", chrome: "#5" }),
    run: (name, args) => calls.push([name, args]),
    exec: async () => ({ code: 1, stdout: "" }),
    setShared() {},
    checking: () => false,
  });
  const mod = new Mod();
  mod.init({}, { timer: { every() {} }, spawn() {} });
  mod.render();
  assert.equal(JSON.stringify(calls.pop()), JSON.stringify(["layout.resize", { id: "system", px: 28 }]));
  mod.quotas = parseQuotas("codex a@b.com 7d 21% | devin c@d.com* 1d 22% 7d 31%");
  const tree = mod.render();
  assert.equal(JSON.stringify(calls.pop()), JSON.stringify(["layout.resize", { id: "system", px: 48 }]));
  assert.ok(!JSON.stringify(tree).includes("@"));
});
