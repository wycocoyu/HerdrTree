const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

function element(kind = "div", source) {
  const node = { kind, source, items: [], handlers: {}, style: {} };
  const proxy = new Proxy(node, {
    get(target, key) {
      if (key in target) return target[key];
      return (...args) => {
        if (key === "when") {
          if (args[0]) args[1](proxy);
        } else if (key === "child") {
          node.items.push(args[0]);
        } else if (key === "children") {
          node.items.push(...args[0]);
        } else if (key === "id") {
          node.key = args[0];
        } else if (key === "on_mouse_down" || key === "on_mouse_up") {
          node.handlers[`${key}:${args[0]}`] = args[1];
        } else if (key.startsWith("on_")) {
          node.handlers[key] = args[0];
        } else if (key !== "hover") {
          node.style[key] = args.length === 1 ? args[0] : args;
        }
        return proxy;
      };
    },
  });
  return proxy;
}

function find(node, id) {
  if (!node || typeof node !== "object") return null;
  if (node.key === id) return node;
  for (const child of node.items) {
    const hit = find(child, id);
    if (hit) return hit;
  }
  return null;
}

function strings(node) {
  if (typeof node === "string") return [node];
  return node && typeof node === "object" ? node.items.flatMap(strings) : [];
}

function fire(node, event, ...args) {
  assert.ok(node, `missing event target: ${event}`);
  assert.equal(typeof node.handlers[event], "function", event);
  return node.handlers[event](...args);
}

function createTabsFixture() {
  const calls = [];
  const store = new Map();
  const program = { key: "pi", name: "Pi", agent: true, tint: true, icon: "icons/pi.svg" };
  const spaces = [
    { id: "s0", name: "project 0", active: true, tabs: [{ id: "b0", name: "task 0", named: true }, { id: "b1", name: "task 1", named: true }] },
    { id: "s1", name: "project 1", active: false, tabs: [{ id: "b2", name: "task 2", named: true }] },
  ];
  const agents = [
    { address: "t0", pane: "p0", space: "s0", space_name: "project 0", tab: "b0", title: "task 0", program, status: "working" },
    { address: "t2", pane: "p2", space: "s1", space_name: "project 1", tab: "b2", title: "task 2", program, status: "blocked" },
  ];
  const terminals = [
    { ...agents[0], labels: { "pi.session": "mine" } },
    { ...agents[1], labels: {} },
  ];
  const panes = [
    { pane: "p0", terminal: "t0", tab: "b0", title: "task 0", program, status: "working" },
    { pane: "p2", terminal: "t2", tab: "b2", title: "task 2", program, status: "blocked" },
  ];
  const slots = {
    sidebar: { id: "sidebar", size: { px: 288 }, hidden: false },
    "sidebar-lists": { id: "sidebar-lists", active: "focus" },
    panel: { id: "panel", hidden: true },
    "panel-body": { id: "panel-body", active: "files" },
  };
  const focused = { space: "s0", pane: "p0", agent: "t0" };
  const theme = new Proxy(
    { selected: "#2c2c2f", hover: "#202024", working: "#6b93ff", blocked: "#f0a33a", done: "#ececf0", muted: "#a9a9b4", foreground: "#f4f4f6", dim: "#77777f", chrome: "#1f2228" },
    { get: (t, k) => t[k] ?? "#a9a9b4" }
  );
  const cx = {
    notify() {},
    stop_propagation() {},
    spawn() {},
  };

  const dir = __dirname;
  const source = ["name.js", "main.js"]
    .map((f) => fs.readFileSync(path.join(dir, f), "utf8"))
    .join("\n")
    .replace(/^import .*;\r?\n/gm, "")
    .replace(/^export (const|function|async function) /gm, "$1 ")
    .replace(/export function /g, "function ")
    .replace("export default class", "globalThis.Mod = class");

  const context = vm.createContext({
    View: class {},
    div: () => element("div"),
    h_flex: () => element("h"),
    svg: (src) => element("svg", src),
    image: (src) => element("image", src),
    spaces: () => spaces,
    panes: () => panes,
    agents: () => agents,
    terminals: () => terminals,
    focused: () => focused,
    run: (name, args) => calls.push([name, JSON.parse(JSON.stringify(args ?? {}))]),
    theme: () => theme,
    window: () => ({ platform: "macos", titlebar: "none", fullscreen: false }),
    layout: () => ({ children: Object.values(slots), traffic_lights: [20, 20] }),
    settings: () => ({ zoom: 1 }),
    home: () => "/home/test",
    nextCommand: () => new Promise(() => {}),
    shared: () => undefined,
    localStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
    },
  });

  vm.runInContext(source, context, { filename: "t3-tabs/main.js" });
  const mod = new context.Mod();
  mod.init({}, cx);
  return { mod, cx, calls, spaces, agents, terminals, panes, slots, focused };
}

test("t3-tabs omits horizontal session tabs and keeps drag spacer plus action buttons", () => {
  const f = createTabsFixture();
  const root = f.mod.render(f.cx);

  assert.equal(find(root, "tab-scroll"), null);
  assert.equal(find(root, "tab-b0"), null);
  assert.equal(find(root, "tab-b1"), null);
  assert.ok(find(root, "tab-spacer"));

  fire(find(root, "tab-new"), "on_click", {}, f.cx);
  assert.deepEqual(f.calls.pop(), ["mod.open", { name: "t3-new-menu" }]);

  fire(find(root, "panel-files"), "on_click", {}, f.cx);
  assert.deepEqual(f.calls.slice(-2), [
    ["layout.select", { stack: "panel-body", child: "files" }],
    ["layout.show", { id: "panel" }],
  ]);

  f.slots.panel.hidden = false;
  f.slots["panel-body"].active = "files";
  const openRoot = f.mod.render(f.cx);
  fire(find(openRoot, "panel-files"), "on_click", {}, f.cx);
  assert.deepEqual(f.calls.pop(), ["layout.hide", { id: "panel" }]);
});

test("t3-tabs keeps sidebar toggle with urgent agent counts when sidebar is hidden", () => {
  const f = createTabsFixture();
  f.slots.sidebar.hidden = true;
  const bare = f.mod.render(f.cx);

  assert.deepEqual(bare.items.slice(0, 2).map((n) => n.key), ["sidebar-toggle", "tab-spacer"]);
  const toggle = find(bare, "sidebar-toggle");
  assert.deepEqual(toggle.items.slice(1).map((n) => [n.key, strings(n)]), [
    ["agents-blocked", ["!", "1"]],
    ["agents-working", ["1"]],
  ]);

  fire(toggle, "on_click", {}, f.cx);
  assert.deepEqual(f.calls.pop(), ["layout.toggle", { id: "sidebar" }]);
});

test("t3-tabs keeps agent view toggle, agent bar, and shell exit behavior", () => {
  const f = createTabsFixture();
  assert.equal(find(f.mod.render(f.cx), "view-toggle"), null);

  f.slots.view = { id: "view", active: "main" };
  fire(find(f.mod.render(f.cx), "view-toggle"), "on_click", {}, f.cx);
  assert.deepEqual(f.calls.pop(), ["layout.select", { stack: "view", child: "agent" }]);

  f.slots.view.active = "agent";
  const bar = f.mod.render(f.cx);
  assert.ok(strings(find(bar, "agent-bar")).includes("mine"));

  f.calls.length = 0;
  f.panes.push({ pane: "p9", terminal: "t9", tab: "b0", title: "zsh", program: { key: "shell", name: "zsh", shell: true }, status: null });
  f.mod.render(f.cx);
  assert.deepEqual(f.calls.splice(0), [
    ["layout.select", { stack: "view", child: "main" }],
    ["pane.focus", { pane: "p9" }],
  ]);
});
