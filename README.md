# herdr-main-plus

An enhanced personal layout cloned from [Herdr](https://herdr.dev)'s built-in `main` layout, bundled with the `herdr-task-group` skill for grouping multi-agent sessions by requirement across both external orchestrators (such as Antigravity / AGY) and in-terminal Leads (such as OMP, Codex, and Pi).

## What Changes Over Native `main`

- **Full agent session coverage (`mods/sheet-side-plus/agents.js`)**: Merges `agents()` with live agent panes from `panes()` (`p.program.agent || p.app`) so sessions without an active status report (`status: null`) still appear.
- **Requirement tree grouping (`herdr.group` / `herdr.group_title`)**: Collapses sessions dispatched for the same task/requirement into a single `需求` tree in both `Priority` and `Grouped by space` modes, while preserving native `hc` `├` / `└` process sub-agent trees inside each session.
- **Bundled `herdr-task-group` skill & `herdr-group-tag` CLI (`skills/herdr-task-group/`)**: Neutral, zero-dependency Python helper that auto-detects either external `ANTIGRAVITY_CONVERSATION_ID` or in-terminal `$HC_TERMINAL_ID` (and accepts explicit `--group` / `--title`) to tag terminals with `herdr.group` and `herdr.group_title`.
- **Two-line session cards & expanded `Idle`**: Shows the full session title on line 1 and `folder` + space name + terminal ID (`tN`) on line 2, with `Idle` expanded by default.
- **Bright neutral slate palette & lettered space tiles (`layouts/main-plus.json`)**: Uses a readable `#272b33` / `#2d323b` palette and defaults `space_marks` to `"letter"`.
- **Pane terminal ID badge (`mods/sheet-pane-id/main.js`)**: Displays `[tN]` (`p.terminal`) in each pane header next to the title.
- **Quick search binding (`keys.json`)**: Binds `Alt+F` in `layout:main-plus` to `mod.open:agents-list` when `agents-list` (from `tahadx/workspace`) is installed, falling back to `app.palette` otherwise.

## Install

Requires Herdr desktop (`herdr-app`) with the built-in `sheet-side` / `pane` / `workspace-chrome` assets.

```sh
git clone https://github.com/wycocoyu/herdr-main-plus.git
cd herdr-main-plus
chmod +x install.sh
./install.sh
herdr-app do layout.switch --name main-plus
```

`install.sh` also installs `herdr-group-tag` into `~/.local/bin/` and symlinks `skills/herdr-task-group` into `~/.agents/skills/` and `~/.omp/agent/skills/` so both external orchestrators and in-terminal Leads discover it automatically.

Verify layout, mods, and tests:

```sh
python3 -m unittest discover -s tests -p "test_*.py" -v
herdr-app check ~/.config/herdr-app/mods/sheet-side-plus
herdr-app check ~/.config/herdr-app/mods/sheet-pane-id
herdr-app status
```

<details>
<summary>中文说明</summary>

# herdr-main-plus

基于 [Herdr](https://herdr.dev) 原生 `main` 布局克隆改造的增强版工作区布局，内置 `herdr-task-group` 技能，用于将外置主控（如 Antigravity / AGY）或 Herdr 终端内 Lead（如 OMP、Codex、Pi）派发的多条并行会话按需求自动聚合成折叠树。

## 核心增强项

- **补全全部 Agent 会话（`mods/sheet-side-plus/agents.js`）**：合并 `agents()` 与 `panes()` 中所有 Agent 终端（`p.program.agent || p.app`），即使 `status: null` 也不会在侧栏漏掉。
- **按需求树折叠归组（`herdr.group` / `herdr.group_title`）**：支持在 `Priority` 与 `Grouped by space` 两种视图下，把同一需求派出的多个会话归进可折叠的需求子级，并兼容保留 `hc` 原生 `├` / `└` 进程父子树。
- **内置 `herdr-task-group` 技能与 `herdr-group-tag` 工具（`skills/herdr-task-group/`）**：纯 Python 标准库实现，自动识别 `ANTIGRAVITY_CONVERSATION_ID` 或终端内 `$HC_TERMINAL_ID`（也支持显式 `--group` / `--title`），打上通用 `herdr.group` 与 `herdr.group_title` 标签，与具体客户端解耦。
- **双行会话卡片与默认展开 `Idle`**：第 1 行展示完整会话标题，第 2 行展示文件夹图标、Space 名称与终端编号（`tN`），默认展开 `Idle` 分组。
- **提亮中灰配色与字母方块（`layouts/main-plus.json`）**：采用 `#272b33` / `#2d323b` 护眼亮灰配色，并将 `space_marks` 默认设为 `"letter"`。
- **窗格顶栏 `[tN]` 徽标（`mods/sheet-pane-id/main.js`）**：在分屏窗格标题旁显示终端编号 `p.terminal`。
- **`Alt+F` 快捷搜索（`keys.json`）**：已装 `agents-list` 时打开树形搜索浮窗，否则自动回退到原生 `app.palette`。

## 安装方式

```sh
git clone https://github.com/wycocoyu/herdr-main-plus.git
cd herdr-main-plus
chmod +x install.sh
./install.sh
herdr-app do layout.switch --name main-plus
```

`install.sh` 会同步把 `herdr-group-tag` 软链进 `~/.local/bin/`，并把 `skills/herdr-task-group` 挂进 `~/.agents/skills/` 与 `~/.omp/agent/skills/`，外置 AGY 与终端内 OMP 均可直接加载。

校验命令：

```sh
python3 -m unittest discover -s tests -p "test_*.py" -v
herdr-app check ~/.config/herdr-app/mods/sheet-side-plus
herdr-app check ~/.config/herdr-app/mods/sheet-pane-id
herdr-app status
```

</details>
