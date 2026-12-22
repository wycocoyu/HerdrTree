# herdr-main-plus

Two cohesive [Herdr](https://herdr.dev) workspace layouts sharing the `#272b33` / `#2d323b` bright neutral slate palette and bundled with the `herdr-task-group` skill for grouping multi-agent sessions across external orchestrators (Antigravity / AGY) and in-terminal Leads (OMP, Codex, Pi):

- **`herdr-t3` (T3 Fusion Layout)**: Combines top clickable `t3-spaces` with bottom `t3-focus` cards (`Search spaces...` filter, `Settle`, `Snooze`, `Reference`, `Mark unread`), enhanced with full `allSessions` coverage, Lead / `herdr.group` collapsible sub-agent cards, `[tN]` pane badges (`mods/t3-pane/main.js`), and `Alt+F` quick search (with `t3-limits` removed).
- **`main-plus` (Classic Dual-List Layout)**: Enhanced `main` layout with `sheet-side-plus` (`Spaces` + status-grouped `Sessions`), `需求` folding trees, and `sheet-pane-id` `[tN]` badges.

## What Changes Over Upstream

- **Top `Spaces` + Bottom `Focus` Fusion (`layouts/herdr-t3.json`, `mods/t3-focus/main.js`)**: Keeps clickable `t3-spaces` (project favicons/letter marks + worktrees) above `t3-focus` (preserving `Search spaces...`, `Settle`, `Snooze`, `Mark unread`, and drag/menu `Reference`).
- **Full agent session coverage & Lead / Requirement trees (`mods/sheet-side-plus/agents.js`, `mods/t3-focus/main.js`)**: Merges `agents()` with live agent panes from `panes()` (`p.program.agent || p.app`) so `status: null` idle sessions stay visible, and collapses `herdr.group` / `agy.cid` groups plus `hc` `parent` sub-agents into expandable tree cards.
- **Bundled `herdr-task-group` skill & `herdr-group-tag` CLI (`skills/herdr-task-group/`)**: Neutral, zero-dependency Python helper that auto-detects either external `ANTIGRAVITY_CONVERSATION_ID` or in-terminal `$HC_TERMINAL_ID` (and accepts explicit `--group` / `--title`) to tag terminals with `herdr.group` and `herdr.group_title`.
- **Bright neutral slate palette (`layouts/main-plus.json`, `layouts/herdr-t3.json`)**: Uses a readable `#272b33` / `#2d323b` slate palette instead of near-black defaults.
- **Pane terminal ID badge (`mods/sheet-pane-id/main.js`, `mods/t3-pane/main.js`)**: Displays `[tN]` (`p.terminal`) in each pane header next to the title.
- **Quick search binding (`keys.json`)**: Binds `Alt+F` in both `layout:main-plus` and `layout:herdr-t3` to `mod.open:agents-list` when `agents-list` (from `tahadx/workspace`) is installed, falling back to `app.palette` otherwise.

> Attribution: `mods/t3-*`, `layouts/herdr-t3.json`, and `themes/herdr-t3.json` are adapted from [`dogebonker/herdr-t3-code`](https://github.com/dogebonker/herdr-t3-code) (Apache-2.0) with `t3-limits` removed and Lead/group tree fusion added.

## Install

Requires Herdr desktop (`herdr-app`) with the built-in `sheet-side` / `pane` / `workspace-chrome` assets.

```sh
git clone https://github.com/wycocoyu/herdr-main-plus.git
cd herdr-main-plus
chmod +x install.sh
./install.sh
herdr-app do layout.switch --name herdr-t3  # or main-plus
```

`install.sh` also installs `herdr-group-tag` into `~/.local/bin/` and symlinks `skills/herdr-task-group` into `~/.agents/skills/` and `~/.omp/agent/skills/` so both external orchestrators and in-terminal Leads discover it automatically.

Verify layout, mods, and tests:

```sh
python3 -m unittest discover -s tests -p "test_*.py" -v
node --test mods/t3-focus/check-focus.cjs
herdr-app check ~/.config/herdr-app/mods/t3-focus
herdr-app check ~/.config/herdr-app/mods/sheet-side-plus
herdr-app status
```

<details>
<summary>中文说明</summary>

# herdr-main-plus

基于 [Herdr](https://herdr.dev) 与 [`dogebonker/herdr-t3-code`](https://github.com/dogebonker/herdr-t3-code) 融合打造的个人增强工作区布局仓，统一采用 `#272b33` / `#2d323b` 提亮中性灰蓝配色，并内置 `herdr-task-group` 跨端需求归组技能：

- **`herdr-t3`（T3 融合主布局）**：上方保留可点击的 `t3-spaces`（字母方块 / 项目图标 + Worktree 缩进），下方为 `t3-focus` 卡片列表（保留 `Search spaces...` 筛选弹窗、`Settle`、`Snooze`、`Mark unread` 与跨终端引用），已融合全量 `allSessions` 会话补全、Lead / `herdr.group` 主从可展开子卡片、`t3-pane` `[tN]` 编号徽标与 `Alt+F` 快捷搜索（已去除后台轮询 `t3-limits`）。
- **`main-plus`（双区经典布局）**：保留基于官方 `main` 改造的 `sheet-side-plus`（Spaces + 状态分组列表 + 需求折叠树）与 `sheet-pane-id` `[tN]` 徽标。

## 安装方式

```sh
git clone https://github.com/wycocoyu/herdr-main-plus.git
cd herdr-main-plus
chmod +x install.sh
./install.sh
herdr-app do layout.switch --name herdr-t3  # 或 main-plus
```

`install.sh` 会同步安装两套布局、全套 Mod、`herdr-group-tag` CLI 与 `herdr-task-group` 技能（外置 AGY 与终端内 OMP 均可直接发现）。

校验命令：

```sh
python3 -m unittest discover -s tests -p "test_*.py" -v
node --test mods/t3-focus/check-focus.cjs
herdr-app check ~/.config/herdr-app/mods/t3-focus
herdr-app check ~/.config/herdr-app/mods/sheet-side-plus
herdr-app status
```

</details>
