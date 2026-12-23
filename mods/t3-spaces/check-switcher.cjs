const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

function element(kind = "div") {
  const node = { kind, items: [], handlers: {}, style: {} };
  const proxy = new Proxy(node, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => {
        if (key === "when") { if (args[0]) args[1](proxy); }
        else if (key === "child") node.items.push(args[0]);
        else if (key === "children") node.items.push(...args[0]);
        else if (key === "on_mouse_down" || key === "on_mouse_up") node.handlers[`${key}:${args[0]}`] = args[1];
        else if (key.startsWith("on_")) node.handlers[key] = args[0];
        else if (key === "id") node.key = args[0];
        else node.style[key] = args.length === 1 ? args[0] : args;
        return proxy;
      };
    },
  });
  return proxy;
}

function find(node, id) {
  if (!node || typeof node !== "object") return null;
  if (node.key === id) return node;
  for (const c of node.items) { const h = find(c, id); if (h) return h; }
  return null;
}

function texts(node) {
  if (typeof node === "string") return [node];
  return node && typeof node === "object" ? node.items.flatMap(texts) : [];
}

function createFixture(spaceCount = 10) {
  const ps = [];
  const sp = Array.from({ length: spaceCount }, (_, i) => ({
    id: `s${i}`,
    name: `repo-${i}`,
    active: i === 0,
    folder: `/work/r${i}`,
    tabs: Array.from({ length: (i % 3) + 1 }, (__, j) => ({ id: `tb-${i}-${j}`, name: `t${j}`, active: j === 0 })),
  }));
  const ag = [{ address: "t1", space: "s0", status: "working" }];
  const store = {};
  const calls = [];
  const storage = new Map();
  const cx = { notify() {}, stop_propagation() {}, spawn() {}, timer: { every() {} } };
  const env = {
    View: class {}, div: () => element("div"), h_flex: () => element("h"), v_flex: () => element("v"),
    svg: () => element("svg"), image: () => element("image"),
    spaces: () => sp, agents: () => ag, machines: () => [], panes: () => ps, layout: () => ({ id: "root", children: [] }),
    theme: () => new Proxy({}, { get: () => "#444" }),
    props: () => ({ mode: "switcher", node: "focus-spaces" }),
    shared: (k) => store[k] ?? null,
    setShared: (k, v) => { store[k] = v; },
    run: (...args) => calls.push(args),
    openOverlay() {}, exec: async () => ({ code: 0 }), hc: async () => ({ code: 0 }),
    watchFolder: async () => {}, window: () => ({}), readTextFile: async () => "", pickFolder: async () => null,
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
    home: () => "/Users/me",
    appHome: () => "/tmp",
  };
  const src = ["space-icon.js", "main.js"].map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n")
    .replace(/^import .*;\r?\n/gm, "").replace(/^export (const|function|async function) /gm, "$1 ")
    .replace("export default class", "globalThis.Mod = class");
  const ctx = vm.createContext(env);
  vm.runInContext(src, ctx, { filename: "t3-spaces/main.js" });
  const mod = new ctx.Mod();
  mod.init({}, cx);
  return { mod, cx, store, calls, ps, sp, render: () => mod.render(cx) };
}

test("grid renders by default with layer toggle row, no chip bar anywhere", () => {
  const f = createFixture(10);
  const tree = f.render();
  assert.ok(find(tree, "workspace-grid"));
  assert.ok(find(tree, "space-card-all"));
  assert.ok(find(tree, "space-card-s9"));
  assert.ok(texts(find(tree, "space-card-s0")).includes("1 个标签页 · 1"));
  assert.ok(find(tree, "spaces-layer-row"));
  assert.ok(find(tree, "spaces-layer-switch"));
  assert.equal(find(tree, "space-chip-all"), null);
  assert.equal(find(tree, "workspace-chips-wrap"), null);
  assert.equal(find(tree, "spaces-more"), null);
  assert.equal(find(tree, "spaces-collapse"), null);
  // always-open grid resizes by row count: 11 cards -> 6 rows -> 34+6*50+30 = 364
  assert.ok(f.calls.some((c) => c[0] === "layout.resize" && c[1].id === "focus-spaces" && c[1].px === 364));
});

test("layer switch hides the whole workspace layer, persists, and shrinks to the toggle row", () => {
  const f = createFixture(4);
  let tree = f.render();
  find(tree, "spaces-layer-switch").handlers.on_click({}, f.cx);

  tree = f.render();
  assert.equal(find(tree, "workspace-grid"), null);
  assert.equal(find(tree, "spaces-heading"), null);
  assert.ok(find(tree, "spaces-layer-row"), "toggle row survives so the layer can be turned back on");
  assert.ok(f.calls.some((c) => c[0] === "layout.resize" && c[1].px === 30));

  find(tree, "spaces-layer-switch").handlers.on_click({}, f.cx);
  tree = f.render();
  assert.ok(find(tree, "workspace-grid"));
  assert.ok(f.calls.some((c) => c[0] === "layout.resize" && c[1].px === 214));
});

test("clicking card sets shared t3.scope and switches space, clicking 全部 clears scope", () => {
  const f = createFixture(4);
  let tree = f.render();
  find(tree, "space-card-s2").handlers.on_click({ modifiers: {} }, f.cx);
  assert.equal(JSON.stringify(f.store["t3.scope"]), JSON.stringify(["s2"]));
  assert.ok(f.calls.some((c) => c[0] === "space.select" && c[1].id === "s2"));

  tree = f.render();
  find(tree, "space-card-all").handlers.on_click({ modifiers: {} }, f.cx);
  assert.equal(JSON.stringify(f.store["t3.scope"]), JSON.stringify([]));
});

test("hidden layer with an active scope offers and clears the filter chip", () => {
  const f = createFixture(4);
  let tree = f.render();
  find(tree, "space-card-s1").handlers.on_click({ modifiers: {} }, f.cx);
  tree = f.render();
  find(tree, "spaces-layer-switch").handlers.on_click({}, f.cx);

  tree = f.render();
  const clear = find(tree, "spaces-clear-scope");
  assert.ok(clear, "scope chip appears while filtering with the layer hidden");
  assert.ok(texts(clear).includes("筛选中 · 清除"));

  clear.handlers.on_click({ modifiers: {} }, f.cx);
  assert.equal(JSON.stringify(f.store["t3.scope"]), JSON.stringify([]));
  tree = f.render();
  assert.equal(find(tree, "spaces-clear-scope"), null);
});

test("a \"~\" space renders as its terminal's live cwd basename", () => {
  const f = createFixture(2);
  f.sp.push({ id: "shome", name: "~", active: false, folder: "/Users/me", tabs: [{ id: "tb-home", name: "t0", active: true }] });
  f.ps.push({ pane: "pn-home", tab: "tb-home", terminal: "t139", cwd: "/Users/me/workspaces/ht", program: { shell: true } });
  const tree = f.render();
  const card = find(tree, "space-card-shome");
  assert.ok(card, "home space card exists");
  assert.ok(texts(card).includes("ht"), "grid shows the live cwd basename, not ~");
  assert.ok(!texts(card).includes("~"), "no bare tilde label");
});
