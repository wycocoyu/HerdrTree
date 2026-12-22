# HerdrTree

面向 [Herdr](https://herdr.dev) 多 Agent 终端的增强工作台布局集，融合 **工作区卡片网格**、**主从 Lead 需求折叠树**、**全量会话覆盖** 与 **全中文 Focus 交互**，并内置跨端 `herdr-task-group` 需求归组技能。

<div align="center">

<img src="docs/assets/hero-zh.png" width="100%" alt="HerdrTree 工作台总览：顶部工作区卡片网格、主从 Lead 需求折叠树与窗格 [tN] 编号徽标" />

<sub>由 `tools/render-assets.mjs` 直接渲染的示例界面预览。</sub>

</div>

<table>
<tr><th width="50%">工作区卡片网格（默认常驻 · 可整层隐藏）</th><th width="50%">双路 Lead 需求树 + 全中文右键菜单</th></tr>
<tr>
<td width="50%" valign="top"><img src="docs/assets/workspace-switcher-zh.png" width="100%" alt="工作区卡片网格与可隐藏开关条" /></td>
<td width="50%" valign="top"><img src="docs/assets/lead-and-menu-zh.png" width="100%" alt="双路 Lead 需求折叠树与中文右键菜单及延后提醒" /></td>
</tr>
</table>

## 核心特性

- **工作区卡片网格与可隐藏设计开关（`mods/t3-spaces/main.js`）**
  - **默认常驻**：顶部直接展示两列等宽工作区卡片网格，展示项目 Favicon / 彩色字母方块与 `<N> 个标签页`，按卡片行数自动收紧高度（`layout.resize`），并与下方 `Focus` 列表及 `搜索 Space…` 弹窗双向同步选中态（左键切换工作区并过滤会话，`Shift+点击` 可多选过滤，点 `全部` 查看全量会话）。
  - **可整层隐藏**：面板底部内置「工作区层」持久化开关，关闭后整个工作区层收起为一行开关条，只留需求折叠树与会话列表；关闭期间若仍有工作区筛选生效，开关条上会出现「筛选中 · 清除」一键复位。

- **主从 Lead / 需求折叠卡片树（`mods/t3-focus/main.js`）**
  - 自动把 `herdr.group` / `agy.cid` 同需求派出的多终端，以及原生 `hc run --bg` 的 `parent` 父子进程聚合成带 `▾ N` 折叠钮的树状卡片。
  - 外置主控（如 Antigravity / AGY）与终端内 Lead（如 OMP、Codex、Pi）共用同一套中立 `herdr.group` 协议，子项可直接点击跳转（`agent.focus` / `terminal.peek`）。

- **全量会话补全与中文 Focus 侧栏（`mods/t3-focus/main.js`、`mods/t3-chrome/main.js`）**
  - 合并 `agents()` 与 `panes()` 中的 Agent 终端（`p.program.agent || p.app`），不再丢失 `status: null` 的闲置会话。
  - 完成侧栏与右键菜单全量汉化：支持 `标为未读`、`引用到当前终端`、`置顶`、`收起`、`延后提醒至`（`1 小时后`、`3 小时后`、`今晚`、`明天 9:00`、`下周 周一 9:00`、`选择日期与时间…`）及 `设置`。

- **提亮灰蓝配色、窗格 `[tN]` 徽标与 `Alt+F` 快捷搜索**
  - 布局提供 `#272b33` / `#2d323b` 护眼灰蓝暗色与白底清爽视觉，按需通过主题或 `Cmd+Shift+T` 微调。
  - 在 `t3-pane` 与 `sheet-pane-id` 窗格顶栏展示 `[tN]` 终端编号，并在 `keys.json` 为 `herdr-t3` 与 `main-plus` 绑定 `Alt+F` 树形搜索。

- **双布局共存与内置 `herdr-task-group` 技能（`skills/herdr-task-group/`）**
  - 安装脚本同时安装融合版 **`herdr-t3`** 与经典双区 **`main-plus`** 两套布局（已剔除后台轮询 `t3-limits`）。
  - 自动把 `herdr-group-tag` CLI 软链进 `~/.local/bin/`，并把 `herdr-task-group` 挂进 `~/.agents/skills/` 与 `~/.omp/agent/skills/`。

## 一键安装（由 Agent 自动完成）

复制下面这句发给你的 AI 编码助手（Antigravity / OMP / Claude / Codex），即可自动克隆并运行 `./install.sh` 启用 `HerdrTree`：

```text
帮我安装并启用 HerdrTree 工作台布局：https://github.com/wycocoyu/HerdrTree
```

> 致谢声明：本仓 `mods/t3-*`、`layouts/herdr-t3.json` 与 `themes/herdr-t3.json` 基于 [`dogebonker/herdr-t3-code`](https://github.com/dogebonker/herdr-t3-code)（Apache-2.0）改造，已移除 `t3-limits` 后台额度轮询，并加入工作区卡片网格与可隐藏开关、Lead 需求树、`[tN]` 徽标与中文界面。

<details>
<summary>English README</summary>

# HerdrTree

Enhanced [Herdr](https://herdr.dev) workspace layouts (`herdr-t3` & `main-plus`) combining an always-on **workspace card grid** with a persistent hideable layer switch, **Lead / Requirement tree grouping**, **full agent session coverage**, and the bundled **`herdr-task-group`** multi-agent grouping skill.

## Install

Ask your AI coding agent to install and enable `https://github.com/wycocoyu/HerdrTree` via `./install.sh`.

</details>
