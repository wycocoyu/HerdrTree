#!/usr/bin/env node
// Generate light-theme README PNG assets directly from illustrative HerdrTree UI fixtures.
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "..");
const outDir = resolve(repo, "docs/assets");

// Crisp light-github / Alma-style white + cool-gray palette for GitHub README readability
const c = {
  chrome: "#f6f8fa",
  background: "#ffffff",
  surface: "#eef1f4",
  popover: "#ffffff",
  hover: "#eaeef2",
  selected: "#ffffff",
  cardIdle: "#f0f3f6",
  border: "#d8dee4",
  input: "#8c959f",
  accent: "#0969da",
  foreground: "#1f2328",
  terminal_foreground: "#24292f",
  muted: "#57606a",
  dim: "#6e7781",
  green: "#1a7f37",
  purple: "#6e40c9",
  purpleBg: "#f2edff",
  amber: "#9a6700",
};

const baseCss = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: transparent;
  color: ${c.foreground};
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "SF Pro Text", sans-serif;
  -webkit-font-smoothing: antialiased;
}
.mono { font-family: "JetBrains Mono", "SF Mono", Menlo, monospace; }
.badge-id {
  background: ${c.purpleBg};
  color: ${c.purple};
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 10px;
  font-weight: 600;
}
.dot-green { width: 7px; height: 7px; border-radius: 99px; background: ${c.green}; display: inline-block; }
.dot-idle { width: 7px; height: 7px; border-radius: 99px; border: 1.4px solid ${c.dim}; display: inline-block; }
.dot-work { width: 10px; height: 10px; border-radius: 99px; border: 1.6px dashed ${c.accent}; display: inline-block; }
.chip {
  height: 24px; padding: 0 8px; border-radius: 7px; font-size: 11.5px;
  display: inline-flex; align-items: center; color: ${c.muted}; border: 1px solid transparent;
}
.chip.active {
  background: ${c.selected}; border-color: ${c.border}; color: ${c.foreground}; font-weight: 600;
  box-shadow: 0 1px 2px rgba(31,35,40,0.06);
}
.avatar {
  width: 22px; height: 22px; border-radius: 5px; display: inline-flex;
  align-items: center; justify-content: center; font-weight: 700; font-size: 11px; color: #fff; flex: none;
}
.avatar-sm { width: 14px; height: 14px; border-radius: 4px; font-size: 8.5px; }
`;

function wrapDoc(width, height, bodyHtml) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${baseCss}</style></head>
<body style="width:${width}px;height:${height}px;overflow:hidden;">${bodyHtml}</body></html>`;
}

function heroHtml() {
  return wrapDoc(1180, 720, `
  <div style="width:1180px;height:720px;border-radius:14px;overflow:hidden;border:1px solid ${c.border};background:${c.chrome};display:flex;">
    <!-- Sidebar 296px -->
    <div style="width:296px;height:100%;background:${c.chrome};border-right:1px solid ${c.border};display:flex;flex-direction:column;">
      <div style="height:38px;padding:0 12px;display:flex;align-items:center;justify-content:space-between;">
        <div style="display:flex;gap:7px;">
          <span style="width:11px;height:11px;border-radius:99px;background:#ff5f57;display:inline-block;"></span>
          <span style="width:11px;height:11px;border-radius:99px;background:#febc2e;display:inline-block;"></span>
          <span style="width:11px;height:11px;border-radius:99px;background:#28c840;display:inline-block;"></span>
        </div>
        <div style="display:flex;gap:10px;color:${c.dim};font-size:12px;"><span>◫</span><span>◧</span></div>
      </div>
      <div style="height:24px;padding:0 14px;font-size:11px;color:${c.dim};display:flex;gap:12px;align-items:center;">
        <span>CPU <b style="color:${c.muted};font-weight:500;">24%</b></span>
        <span>Mem <b style="color:${c.muted};font-weight:500;">41%</b></span>
        <span>GPU <b style="color:${c.muted};font-weight:500;">18%</b></span>
      </div>
      <!-- Workspace card grid (always-on) -->
      <div style="padding:4px 8px 8px;border-bottom:1px solid ${c.border};">
        <div style="height:24px;padding:0 4px;display:flex;align-items:center;justify-content:space-between;font-size:11px;color:${c.dim};margin-bottom:4px;">
          <span>工作区</span><span>+</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;">
          <div style="height:40px;border-radius:8px;padding:0 8px;display:flex;align-items:center;gap:7px;border:1px solid ${c.foreground};background:${c.selected};box-shadow:0 1px 2px rgba(31,35,40,0.07);">
            <span class="avatar" style="width:18px;height:18px;background:${c.surface};color:${c.foreground};font-size:10px;">▤</span>
            <div style="min-width:0;"><div style="font-size:11.5px;font-weight:600;color:${c.foreground};">全部</div><div style="font-size:9.5px;color:${c.dim};">26 个标签页</div></div>
          </div>
          <div style="height:40px;border-radius:8px;padding:0 8px;display:flex;align-items:center;gap:7px;border:1px solid ${c.border};background:${c.background};">
            <span class="avatar" style="width:18px;height:18px;background:#1b8a7e;font-size:10px;">O</span>
            <div style="min-width:0;"><div style="font-size:11.5px;font-weight:600;color:${c.foreground};">open-api</div><div style="font-size:9.5px;color:${c.dim};">6 个标签页</div></div>
          </div>
          <div style="height:40px;border-radius:8px;padding:0 8px;display:flex;align-items:center;gap:7px;border:1px solid ${c.border};background:${c.background};">
            <span class="avatar" style="width:18px;height:18px;background:#2f81f7;font-size:10px;">W</span>
            <div style="min-width:0;"><div style="font-size:11.5px;font-weight:600;color:${c.foreground};">web-studio</div><div style="font-size:9.5px;color:${c.dim};">4 个标签页</div></div>
          </div>
          <div style="height:40px;border-radius:8px;padding:0 8px;display:flex;align-items:center;gap:7px;border:1px solid ${c.border};background:${c.background};">
            <span class="avatar" style="width:18px;height:18px;background:#cf6a32;font-size:10px;">C</span>
            <div style="min-width:0;"><div style="font-size:11.5px;font-weight:600;color:${c.foreground};">cli-runner</div><div style="font-size:9.5px;color:${c.dim};">3 个标签页</div></div>
          </div>
        </div>
        <div style="margin-top:6px;padding-top:5px;border-top:1px solid ${c.border};display:flex;align-items:center;gap:5px;font-size:10px;color:${c.dim};">
          <span>⚙</span><span>工作区层</span>
          <span style="flex:1;"></span>
          <span style="width:22px;height:13px;border-radius:99px;background:${c.green};display:inline-flex;align-items:center;justify-content:flex-end;padding:0 2px;"><span style="width:9px;height:9px;border-radius:99px;background:#fff;"></span></span>
        </div>
      </div>
      <!-- Search bar -->
      <div style="height:34px;padding:0 10px;display:flex;align-items:center;gap:8px;color:${c.dim};font-size:12px;">
        <div style="flex:1;height:24px;border-radius:6px;padding:0 8px;display:flex;align-items:center;gap:6px;background:${c.background};border:1px solid ${c.border};">
          <span>⌕</span><span>搜索</span>
        </div>
        <span>⊟</span><span>⊞</span><span>✎</span>
      </div>
      <!-- Focus cards -->
      <div style="flex:1;padding:6px 8px;display:flex;flex-direction:column;gap:6px;overflow:hidden;">
        <div style="padding:2px 6px;display:flex;justify-content:space-between;font-size:11px;color:${c.dim};font-weight:500;">
          <span>运行中</span><span>1 ⌄</span>
        </div>
        <!-- Lead grouped card (Working at top) -->
        <div style="border-radius:10px;background:${c.selected};border:1px solid ${c.border};box-shadow:0 1px 3px rgba(31,35,40,0.06);padding:9px 10px;">
          <div style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:${c.dim};margin-bottom:3px;">
            <span class="avatar avatar-sm" style="background:#1b8a7e;">O</span>
            <span style="flex:1;">open-api</span>
            <span style="color:${c.accent};font-weight:600;display:inline-flex;align-items:center;gap:4px;"><span class="dot-work"></span>运行中 2m</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;margin-bottom:2px;">
            <span style="flex:1;font-size:13.5px;font-weight:600;color:${c.foreground};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">1222 | 功能 | 登录流程重构</span>
            <span style="background:${c.surface};color:${c.muted};font-size:10.5px;padding:1px 6px;border-radius:4px;">▾ 3</span>
            <span style="font-size:12px;color:${c.muted};">π</span>
          </div>
          <div style="font-size:11px;color:${c.dim};margin-bottom:6px;">feat/auth · 1 sub-agent working</div>
          <div style="border-left:1.5px solid ${c.border};padding-left:8px;display:flex;flex-direction:column;gap:3px;">
            <div style="height:24px;padding:0 6px;border-radius:5px;background:${c.hover};display:flex;align-items:center;gap:6px;font-size:12px;">
              <span style="color:${c.foreground};flex:1;">π 1222 | 优化 | Token 校验提取</span>
              <span class="mono" style="font-size:10px;color:${c.dim};">t12r</span><span class="dot-work"></span>
            </div>
            <div style="height:24px;padding:0 6px;border-radius:5px;display:flex;align-items:center;gap:6px;font-size:12px;">
              <span style="color:${c.muted};flex:1;">π 1222 | 评审 | 边界单测冷审</span>
              <span class="mono" style="font-size:10px;color:${c.dim};">t12s</span><span class="dot-green"></span>
            </div>
            <div style="height:24px;padding:0 6px;border-radius:5px;display:flex;align-items:center;gap:6px;font-size:12px;">
              <span style="color:${c.muted};flex:1;">>_ scout-deps (hc 子进程)</span>
              <span class="mono" style="font-size:10px;color:${c.dim};">t12j</span><span class="dot-idle"></span>
            </div>
          </div>
        </div>
        <!-- Normal cards -->
        <div style="border-radius:10px;padding:9px 10px;">
          <div style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:${c.dim};margin-bottom:3px;">
            <span class="avatar avatar-sm" style="background:#2f81f7;">W</span>
            <span style="flex:1;">web-studio</span>
            <span style="color:${c.green};font-weight:600;">✓ 已完成</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="flex:1;font-size:13px;color:${c.muted};">1222 | 设计 | 侧栏网格自适应</span>
            <span class="mono" style="font-size:10.5px;color:${c.dim};border:1px solid ${c.border};border-radius:4px;padding:0 4px;">⌘2</span>
            <span style="font-size:12px;color:${c.muted};">π</span>
          </div>
          <div style="font-size:11px;color:${c.dim};margin-top:2px;">feat/grid-ui</div>
        </div>
        <div style="border-radius:10px;padding:9px 10px;">
          <div style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:${c.dim};margin-bottom:3px;">
            <span class="avatar avatar-sm" style="background:#cf6a32;">C</span>
            <span style="flex:1;">cli-runner</span>
            <span>12m</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="flex:1;font-size:13px;color:${c.muted};">1222 | 调试 | 并发锁压力回归</span>
            <span style="font-size:12px;color:${c.muted};">π</span>
          </div>
          <div style="font-size:11px;color:${c.dim};margin-top:2px;">main</div>
        </div>
      </div>
      <!-- Bottom shelves & Settings -->
      <div style="padding:4px 12px 6px;font-size:11.5px;color:${c.dim};display:flex;flex-direction:column;gap:6px;">
        <div style="display:flex;justify-content:space-between;"><span>已延后</span><span>1 &gt;</span></div>
        <div style="display:flex;justify-content:space-between;"><span>已收起</span><span>4 &gt;</span></div>
      </div>
      <div style="height:38px;border-top:1px solid ${c.border};padding:0 12px;display:flex;align-items:center;gap:8px;font-size:12.5px;color:${c.muted};">
        <span>⚙</span><span>设置</span>
      </div>
    </div>
    <!-- Right Work Area -->
    <div style="flex:1;display:flex;flex-direction:column;background:${c.chrome};">
      <div style="height:38px;padding:0 10px;display:flex;align-items:center;gap:6px;">
        <div style="height:26px;padding:0 10px;border-radius:6px;background:${c.background};border:1px solid ${c.border};display:flex;align-items:center;gap:6px;font-size:12px;color:${c.foreground};font-weight:500;">
          <span>π</span><span>1222 | 优化 | Token 校验提取</span><span style="color:${c.dim};">×</span>
        </div>
        <div style="height:26px;padding:0 10px;border-radius:6px;display:flex;align-items:center;gap:6px;font-size:12px;color:${c.muted};">
          <span>π</span><span>1222 | 评审 | 边界单测冷审</span>
        </div>
        <div style="flex:1;"></div>
        <span style="color:${c.dim};font-size:12px;">Files · Changes</span>
      </div>
      <!-- Split panes -->
      <div style="flex:1;padding:2px 8px 8px;display:flex;gap:8px;">
        <div style="flex:1.15;background:${c.background};border:1px solid ${c.border};border-radius:9px;display:flex;flex-direction:column;overflow:hidden;">
          <div style="height:30px;padding:0 10px;display:flex;align-items:center;gap:8px;border-bottom:1px solid ${c.border};background:#fcfcfd;font-size:12px;">
            <span>π</span>
            <span style="font-weight:600;color:${c.foreground};">1222 | 优化 | Token 校验提取</span>
            <span class="badge-id mono">t12r</span>
            <span style="color:${c.dim};flex:1;">~/dev/open-api · feat/auth</span>
            <span class="dot-work"></span>
          </div>
          <div class="mono" style="flex:1;padding:16px;font-size:12px;line-height:1.65;color:${c.terminal_foreground};">
            <div style="color:${c.accent};font-weight:600;margin-bottom:8px;">$ omp --model gpt-6.3-astra</div>
            <div style="color:${c.muted};">→ 已读取 <span style="color:${c.accent};">herdr-task-group/SKILL.md</span></div>
            <div style="color:${c.muted};">→ 机制 A：启动 <span style="color:${c.green};">hc run --bg</span> 子进程 <span class="badge-id">t12j</span></div>
            <div style="color:${c.muted};">→ 机制 B：子 Tab <span class="badge-id">t12s</span> 已打标 <span style="color:${c.amber};">herdr.group=hc:t12r</span></div>
            <div style="margin-top:16px;padding:10px 12px;border-radius:7px;background:${c.chrome};border:1px solid ${c.border};color:${c.muted};">
              <div>✔ 26/26 Focus 交互测试通过</div>
              <div>✔ 4/4 工作区网格与开关测试通过</div>
              <div style="color:${c.green};font-weight:600;margin-top:4px;">[PROVE-IT-WORKS 物理确证通过]</div>
            </div>
          </div>
        </div>
        <div style="flex:0.85;background:${c.background};border:1px solid ${c.border};border-radius:9px;display:flex;flex-direction:column;overflow:hidden;">
          <div style="height:30px;padding:0 10px;display:flex;align-items:center;gap:8px;border-bottom:1px solid ${c.border};background:#fcfcfd;font-size:12px;">
            <span>π</span>
            <span style="font-weight:600;color:${c.muted};">1222 | 评审 | 边界单测冷审</span>
            <span class="badge-id mono">t12s</span>
            <span style="color:${c.dim};flex:1;">~/dev/open-api</span>
            <span class="dot-green"></span>
          </div>
          <div class="mono" style="flex:1;padding:16px;font-size:12px;line-height:1.65;color:${c.muted};">
            <div style="color:${c.green};font-weight:600;margin-bottom:8px;">[Review 结果 · 0 阻塞缺陷]</div>
            <div>- 信任边界校验仅保留 1 处入口</div>
            <div>- 无冗余判空与空 try/catch</div>
            <div>- Diff 与单测覆盖闭环完成</div>
          </div>
        </div>
      </div>
    </div>
  </div>`);
}

function switcherHtml() {
  const cards = [
    { all: true, name: "全部", sub: "26 个标签页 · 3", sel: true },
    { name: "open-api", sub: "6 个标签页 · 2", color: "#1b8a7e", ch: "O" },
    { name: "web-studio", sub: "4 个标签页 · 1", color: "#2f81f7", ch: "W" },
    { name: "cli-runner", sub: "3 个标签页", color: "#cf6a32", ch: "C" },
    { name: "docs-hub", sub: "2 个标签页", color: "#7461e0", ch: "D" },
    { name: "design-kit", sub: "2 个标签页", color: "#2f8f55", ch: "D" },
    { name: "mobile-app", sub: "3 个标签页", color: "#c24f84", ch: "M" },
    { name: "mcp-core", sub: "2 个标签页", color: "#2f81f7", ch: "M" },
    { name: "agent-eval", sub: "2 个标签页", color: "#1b8a7e", ch: "A" },
    { name: "HerdrTree", sub: "2 个标签页", color: "#7461e0", ch: "H" },
  ];
  const cardHtml = (it) => `
          <div style="height:48px;border-radius:9px;padding:0 10px;display:flex;align-items:center;gap:9px;border:1px solid ${it.sel ? c.foreground : c.border};background:${it.sel ? c.selected : c.background};${it.sel ? "box-shadow:0 1px 3px rgba(31,35,40,0.08);" : ""}">
            ${it.all
              ? `<span class="avatar" style="background:${c.surface};color:${c.foreground};">▤</span>`
              : `<span class="avatar" style="background:${it.color};">${it.ch}</span>`}
            <div style="min-width:0;flex:1;">
              <div style="font-size:12.5px;font-weight:600;color:${c.foreground};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.name}</div>
              <div style="font-size:10.5px;color:${c.dim};">${it.sub}</div>
            </div>
          </div>`;
  return wrapDoc(1060, 520, `
  <div style="width:1060px;height:520px;border-radius:14px;background:${c.chrome};border:1px solid ${c.border};padding:20px;display:flex;gap:20px;">
    <!-- Left: default always-on grid in the real sidebar width -->
    <div style="width:320px;background:${c.background};border:1px solid ${c.border};border-radius:12px;padding:12px;display:flex;flex-direction:column;">
      <div style="font-size:12px;font-weight:600;color:${c.foreground};margin-bottom:10px;">默认形态 · 卡片网格常驻（胶囊流已退役）</div>
      <div style="background:${c.chrome};border:1px solid ${c.border};border-radius:10px;padding:8px;display:flex;flex-direction:column;">
        <div style="display:flex;justify-content:space-between;font-size:11px;color:${c.dim};padding:0 4px 6px;"><span>工作区</span><span>+</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          ${cards.slice(0, 4).map(cardHtml).join("")}
        </div>
        <div style="margin-top:8px;padding-top:6px;border-top:1px solid ${c.border};display:flex;align-items:center;gap:5px;font-size:10.5px;color:${c.dim};">
          <span>⚙</span><span>工作区层</span>
          <span style="flex:1;"></span>
          <span style="width:24px;height:14px;border-radius:99px;background:${c.green};display:inline-flex;align-items:center;justify-content:flex-end;padding:0 2px;"><span style="width:10px;height:10px;border-radius:99px;background:#fff;"></span></span>
        </div>
      </div>
      <div style="margin-top:12px;padding:10px;border-radius:8px;background:${c.chrome};border:1px solid ${c.border};font-size:11.5px;color:${c.muted};line-height:1.6;">
        <div>• 双列卡片直接常驻，不再有 +N 展开/收起</div>
        <div>• 高度按卡片行数自动收紧，余量让给会话列表</div>
        <div>• 点卡片：切工作区 + 过滤下方会话（Shift 多选）</div>
        <div>• 底部开关可整层隐藏，状态跨重启记忆</div>
      </div>
    </div>
    <!-- Right: hidden state -> only the toggle strip survives -->
    <div style="flex:1;background:${c.background};border:1px solid ${c.border};border-radius:12px;padding:12px;display:flex;flex-direction:column;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span style="font-size:12px;font-weight:600;color:${c.foreground};">开关关闭后 · 整层收起为一行（只留需求树与会话）</span>
      </div>
      <div style="background:${c.chrome};border:1px solid ${c.border};border-radius:10px;display:flex;align-items:center;gap:5px;height:30px;padding:0 10px;font-size:10.5px;color:${c.dim};">
        <span>⚙</span><span>工作区层</span>
        <span style="margin-left:4px;height:18px;padding:0 6px;border-radius:5px;display:inline-flex;align-items:center;font-size:10px;color:${c.amber};background:#fff8e6;border:1px solid #f0d9a8;">筛选中 · 清除</span>
        <span style="flex:1;"></span>
        <span style="width:24px;height:14px;border-radius:99px;background:${c.input};display:inline-flex;align-items:center;padding:0 2px;"><span style="width:10px;height:10px;border-radius:99px;background:#fff;"></span></span>
      </div>
      <div style="flex:1;margin-top:10px;background:${c.chrome};border:1px dashed ${c.border};border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;">
        <div style="font-size:11px;color:${c.dim};">释放出的整块高度全部还给下方 Focus 会话区：</div>
        <div style="border-radius:9px;background:${c.background};border:1px solid ${c.border};padding:9px 10px;">
          <div style="display:flex;align-items:center;gap:6px;font-size:11.5px;color:${c.dim};margin-bottom:3px;">
            <span class="avatar avatar-sm" style="background:#1b8a7e;">O</span><span style="flex:1;">open-api</span>
            <span style="color:${c.accent};font-weight:600;display:inline-flex;align-items:center;gap:4px;"><span class="dot-work"></span>运行中 2m</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span style="flex:1;font-size:13px;font-weight:600;color:${c.foreground};">1222 | 功能 | 登录流程重构</span>
            <span style="background:${c.surface};color:${c.muted};font-size:10.5px;padding:1px 6px;border-radius:4px;">▾ 3</span>
          </div>
        </div>
        <div style="border-radius:9px;background:${c.background};border:1px solid ${c.border};padding:9px 10px;display:flex;align-items:center;gap:6px;">
          <span class="avatar avatar-sm" style="background:#2f81f7;">W</span>
          <span style="flex:1;font-size:13px;color:${c.muted};">1222 | 设计 | 侧栏网格自适应</span>
          <span style="font-size:11px;color:${c.dim};">12m</span>
        </div>
        <div style="font-size:11px;color:${c.dim};margin-top:2px;">关闭期间若筛选仍生效，开关条上给出「筛选中 · 清除」一键复位，避免隐形过滤。</div>
      </div>
    </div>
  </div>`);
}

function leadAndMenuHtml() {
  const menu = [
    ["标为未读", ""],
    ["引用到当前终端", ""],
    ["置顶", ""],
    ["收起", ""],
  ];
  const snoozes = [
    ["1 小时后", "16:57"],
    ["3 小时后", "18:57"],
    ["今晚", "18:00"],
    ["明天", "明天 9:00"],
    ["下周", "周一 9:00"],
    ["选择日期与时间…", ""],
  ];
  return wrapDoc(1060, 520, `
  <div style="width:1060px;height:520px;border-radius:14px;background:${c.chrome};border:1px solid ${c.border};padding:20px;display:flex;gap:20px;">
    <!-- Left: Lead & Requirement Trees -->
    <div style="flex:1;background:${c.background};border:1px solid ${c.border};border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px;">
      <div style="font-size:12.5px;font-weight:600;color:${c.foreground};">双路 Lead / 需求折叠树（herdr.group + hc 父子进程）</div>
      <!-- Card 1 -->
      <div style="border-radius:10px;background:${c.background};padding:10px 12px;border:1px solid ${c.border};box-shadow:0 1px 3px rgba(31,35,40,0.06);">
        <div style="font-size:11.5px;color:${c.dim};display:flex;justify-content:space-between;margin-bottom:4px;">
          <span>● open-api（终端内 OMP Lead 派发）</span><span style="color:${c.accent};font-weight:600;">运行中 3m</span>
        </div>
        <div style="font-size:13.5px;font-weight:600;margin-bottom:8px;">1222 | 功能 | 登录流程重构 <span style="font-size:11px;background:${c.surface};color:${c.muted};padding:1px 6px;border-radius:4px;">▾ 3</span></div>
        <div style="border-left:1.5px solid ${c.border};padding-left:10px;display:flex;flex-direction:column;gap:4px;">
          <div style="padding:4px 8px;border-radius:5px;background:${c.hover};display:flex;justify-content:space-between;font-size:12px;">
            <span>π 主 Lead：方案拆解与聚合</span><span class="badge-id mono">t12w</span>
          </div>
          <div style="padding:4px 8px;border-radius:5px;display:flex;justify-content:space-between;font-size:12px;color:${c.muted};">
            <span>π 可见子 Tab（herdr.group=hc:t12w）</span><span class="badge-id mono">t12y</span>
          </div>
          <div style="padding:4px 8px;border-radius:5px;display:flex;justify-content:space-between;font-size:12px;color:${c.muted};">
            <span>>_ hc run --bg 子进程（parent=t12w）</span><span class="badge-id mono">t12x</span>
          </div>
        </div>
      </div>
      <!-- Card 2 -->
      <div style="border-radius:10px;background:${c.chrome};padding:10px 12px;border:1px solid ${c.border};">
        <div style="font-size:11.5px;color:${c.dim};display:flex;justify-content:space-between;margin-bottom:4px;">
          <span>● HerdrTree（外置主控多 Tab 归组）</span><span style="color:${c.green};font-weight:600;">✓ 已完成</span>
        </div>
        <div style="font-size:13.5px;font-weight:600;margin-bottom:6px;">1222 | 调研 | 跨端协议兼容 <span style="font-size:11px;background:${c.surface};color:${c.muted};padding:1px 6px;border-radius:4px;">▾ 2</span></div>
        <div style="border-left:1.5px solid ${c.border};padding-left:10px;display:flex;flex-direction:column;gap:4px;font-size:12px;color:${c.muted};">
          <div style="display:flex;justify-content:space-between;"><span>π 实施端（SWE-2.1）</span><span class="badge-id mono">t12r</span></div>
          <div style="display:flex;justify-content:space-between;"><span>π 冷审端（Sonnet 5.6）</span><span class="badge-id mono">t12s</span></div>
        </div>
      </div>
    </div>
    <!-- Right: Chinese context menu -->
    <div style="width:340px;background:${c.background};border:1px solid ${c.border};border-radius:12px;padding:14px;display:flex;flex-direction:column;align-items:center;">
      <div style="width:100%;font-size:12.5px;font-weight:600;color:${c.foreground};margin-bottom:14px;">全量中文右键菜单与延后提醒</div>
      <div style="width:270px;background:${c.popover};border:1px solid ${c.border};border-radius:11px;padding:6px;box-shadow:0 12px 28px rgba(31,35,40,0.12);">
        ${menu.map(([label], i) => `
          <div style="height:30px;padding:0 10px;border-radius:6px;display:flex;align-items:center;font-size:13px;background:${i === 3 ? c.hover : "transparent"};color:${c.foreground};">
            ${label}
          </div>
        `).join("")}
        <div style="height:1px;background:${c.border};margin:4px 6px;"></div>
        <div style="padding:4px 10px;font-size:11.5px;color:${c.dim};font-weight:500;">延后提醒至</div>
        ${snoozes.map(([label, extra]) => `
          <div style="height:30px;padding:0 10px;border-radius:6px;display:flex;align-items:center;justify-content:space-between;font-size:13px;">
            <span style="color:${c.foreground};">${label}</span>
            <span style="font-size:11.5px;color:${c.dim};">${extra}</span>
          </div>
        `).join("")}
      </div>
    </div>
  </div>`);
}

await mkdir(outDir, { recursive: true });
const tmpDir = await mkdtemp(join(os.tmpdir(), "herdrtree-assets-"));
const shots = [
  { file: "hero-zh.png", width: 1180, height: 720, html: heroHtml() },
  { file: "workspace-switcher-zh.png", width: 1060, height: 520, html: switcherHtml() },
  { file: "lead-and-menu-zh.png", width: 1060, height: 520, html: leadAndMenuHtml() },
];

try {
  for (const s of shots) {
    const htmlPath = join(tmpDir, s.file.replace(/\.png$/, ".html"));
    const pngPath = join(outDir, s.file);
    await writeFile(htmlPath, s.html, "utf8");
    execFileSync("swift", [join(here, "render-html-png.swift"), htmlPath, pngPath, String(s.width), String(s.height)], { stdio: "inherit" });
    console.log("rendered:", pngPath);
  }
  await writeFile(
    join(outDir, "capture-manifest.json"),
    JSON.stringify({
      repo: "wycocoyu/HerdrTree",
      source: "tools/render-assets.mjs",
      theme: "light",
      data: "illustrative",
      scale: 2,
      files: shots.map((s) => ({ file: s.file, width: s.width, height: s.height })),
    }, null, 2) + "\n",
    "utf8"
  );
} finally {
  await rm(tmpDir, { recursive: true, force: true });
}
