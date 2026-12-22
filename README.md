# HerdrTree

面向 [Herdr](https://herdr.dev) 多 Agent 终端的增强工作台布局集，融合紧凑 **双形态工作区切换**、**主从 Lead 需求折叠树**、**全量会话覆盖** 与 **全中文 Focus 交互**，统一采用提亮中性灰蓝配色（`#272b33` / `#2d323b`），并内置跨端 `herdr-task-group` 需求归组技能。

<div align="center">

<img src="docs/assets/hero-zh.png" width="100%" alt="HerdrTree 工作台总览：顶部工作区胶囊流、主从 Lead 需求折叠树、亮灰蓝配色与窗格 [tN] 编号徽标" />

<sub>由 `tools/render-assets.mjs` 从 `layouts/herdr-t3.json` 真实配色与示例状态直接渲染生成。</sub>

</div>

<table>
<tr><th width="50%">工作区双形态切换（胶囊收起 ↔ 双列卡片）</th><th width="50%">双路 Lead 需求树 + 全中文右键菜单</th></tr>
<tr>
<td width="50%" valign="top"><img src="docs/assets/workspace-switcher-zh.png" width="100%" alt="工作区收起态胶囊流与展开态双列卡片网格对比" /></td>
<td width="50%" valign="top"><img src="docs/assets/lead-and-menu-zh.png" width="100%" alt="双路 Lead 需求折叠树与中文右键菜单及延后提醒" /></td>
</tr>
</table>

## 核心特性

- **双形态工作区切换（`mods/t3-spaces/main.js`）**
  - **收起态**：顶部展示 `全部` + 前 8 个工作区名称胶囊 + `+N ⌄`，按实际换行行数自动收紧高度（`layout.resize`），把更多垂直空间留给会话列表。
  - **展开态**：点击 `+N ⌄` 展开为两列等宽工作区卡片，展示项目 Favicon / 彩色字母方块与 `<N> 个标签页`，并与下方 `Focus` 列表及 `搜索 Space…` 弹窗双向同步选中态（左键切换工作区并过滤会话，`Shift+点击` 可多选过滤，点 `全部` 查看全量会话）。

- **主从 Lead / 需求折叠卡片树（`mods/t3-focus/main.js`）**
  - 自动把 `herdr.group` / `agy.cid` 同需求派出的多终端，以及原生 `hc run --bg` 的 `parent` 父子进程聚合成带 `▾ N` 折叠钮的树状卡片。
  - 外置主控（如 Antigravity / AGY）与终端内 Lead（如 OMP、Codex、Pi）共用同一套中立 `herdr.group` 协议，子项可直接点击跳转（`agent.focus` / `terminal.peek`）。

- **全量会话补全与中文 Focus 侧栏（`mods/t3-focus/main.js`、`mods/t3-chrome/main.js`）**
  - 合并 `agents()` 与 `panes()` 中的 Agent 终端（`p.program.agent || p.app`），不再丢失 `status: null` 的闲置会话。
  - 完成侧栏与右键菜单全量汉化：支持 `标为未读`、`引用到当前终端`、`置顶`、`收起`、`延后提醒至`（`1 小时后`、`3 小时后`、`今晚`、`明天 9:00`、`下周 周一 9:00`、`选择日期与时间…`）及 `设置`。

- **提亮灰蓝配色、窗格 `[tN]` 徽标与 `Alt+F` 快捷搜索**
  - 锁定 `#272b33` / `#2d323b` 中性灰蓝配色，避免极黑底色视觉压抑。
  - 在 `t3-pane` 与 `sheet-pane-id` 窗格顶栏展示 `[tN]` 终端编号，并在 `keys.json` 为 `herdr-t3` 与 `main-plus` 绑定 `Alt+F` 树形搜索。

- **双布局共存与内置 `herdr-task-group` 技能（`skills/herdr-task-group/`）**
  - 安装脚本同时安装融合版 **`herdr-t3`** 与经典双区 **`main-plus`** 两套布局（已剔除后台轮询 `t3-limits`）。
  - 自动把 `herdr-group-tag` CLI 软链进 `~/.local/bin/`，并把 `herdr-task-group` 挂进 `~/.agents/skills/` 与 `~/.omp/agent/skills/`。

## 一键安装

需要先安装桌面端 [Herdr](https://herdr.dev)（内置 `workspace-chrome` / `sheet-side` / `pane` 等基础资源）。

```sh
git clone https://github.com/wycocoyu/HerdrTree.git
cd HerdrTree
chmod +x install.sh
./install.sh
herdr-app do layout.switch --name herdr-t3
```

如果需要切回双区传统列表版，执行：

```sh
herdr-app do layout.switch --name main-plus
```

## 单测、校验与截图重生成

```sh
# 1. Python 安装器与归组 CLI 单测
python3 -m unittest discover -s tests -p "test_*.py" -v

# 2. JS 侧栏、工作区双形态、主题与系统栏单测
node --test mods/t3-spaces/check-switcher.cjs
node --test mods/t3-focus/check-focus.cjs
node --test mods/t3-theme/check-theme.cjs
node mods/t3-spaces/check-icons.cjs
node --test mods/t3-system/check-system.cjs

# 3. Herdr 实机模块与运行态检查
herdr-app check ~/.config/herdr-app/mods/t3-spaces
herdr-app check ~/.config/herdr-app/mods/t3-focus
herdr-app check ~/.config/herdr-app/mods/t3-pane
herdr-app status

# 4. 代码重新渲染 docs/assets/*.png 截图（macOS）
node tools/render-assets.mjs
```

> 致谢声明：本仓 `mods/t3-*`、`layouts/herdr-t3.json` 与 `themes/herdr-t3.json` 基于 [`dogebonker/herdr-t3-code`](https://github.com/dogebonker/herdr-t3-code)（Apache-2.0）改造，已移除 `t3-limits` 后台额度轮询，并加入工作区双形态切换器、Lead 需求树、`[tN]` 徽标与中文界面。

<details>
<summary>English README</summary>

# HerdrTree

Enhanced [Herdr](https://herdr.dev) workspace layouts (`herdr-t3` & `main-plus`) combining a collapsible **dual-mode Workspace switcher**, **Lead / Requirement tree grouping**, **full agent session coverage**, a readable **`#272b33` / `#2d323b` bright slate palette**, and the bundled **`herdr-task-group`** multi-agent grouping skill.

## Highlights

- **Dual-mode Workspace Switcher (`mods/t3-spaces/main.js`)**: Collapses to a compact chip strip (`全部` + top spaces + `+N`) with `layout.resize` auto-fit, and expands into a 2-column workspace card grid synced with Focus filtering via `shared("t3.scope")`.
- **Lead & Requirement Trees (`mods/t3-focus/main.js`, `mods/sheet-side-plus/agents.js`)**: Groups multi-tab sessions tagged with `herdr.group` / `agy.cid` alongside native `hc` `parent` sub-agents into collapsible cards, while keeping `status: null` idle sessions visible via `allSessions()`.
- **Bundled `herdr-task-group` Skill & `herdr-group-tag` CLI (`skills/herdr-task-group/`)**: Works uniformly for both external orchestrators (`ANTIGRAVITY_CONVERSATION_ID`) and in-terminal Leads (`$HC_TERMINAL_ID`).
- **Pane `[tN]` Badges & `Alt+F` Search (`mods/t3-pane/main.js`, `mods/sheet-pane-id/main.js`, `keys.json`)**: Displays terminal IDs on pane headers and binds `Alt+F` to `agents-list` (falling back to `app.palette`).

## Install

```sh
git clone https://github.com/wycocoyu/HerdrTree.git
cd HerdrTree
chmod +x install.sh
./install.sh
herdr-app do layout.switch --name herdr-t3
```

</details>
