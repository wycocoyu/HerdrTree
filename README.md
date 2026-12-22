# herdr-main-plus

An enhanced personal layout cloned from [Herdr](https://herdr.dev)'s built-in `main` layout. It keeps the two-zone sidebar (`Spaces` with lettered color tiles + `Agents` with priority/space grouping and sub-agent trees) while upgrading the session list to two-line cards that include all agent panes, expanded `Idle` sections, `[tN]` terminal ID badges, and `Alt+F` quick search.

## What Changes Over Native `main`

- **Full agent session coverage (`mods/sheet-side-plus/agents.js`)**: Merges `agents()` with live agent panes from `panes()` (`p.program.agent || p.app`) so sessions without an active status report (`status: null`) still appear.
- **Two-line session cards**: In `Priority` and `Pinned` sections, each card shows the full session title on line 1 and `folder` + space name + terminal ID (`tN`) on line 2, while preserving indented `├` / `└` sub-agent trees and the `Grouped by space` toggle.
- **`Idle` expanded by default**: Starts with the `Idle` section open (`idle.open.v2` in `localStorage`) instead of hiding idle sessions behind a collapsed header.
- **Lettered space tiles (`layouts/main-plus.json`)**: Sets `space_marks` default to `"letter"` for colored initial badges in `Spaces`.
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

Verify mods after installing:

```sh
herdr-app check ~/.config/herdr-app/mods/sheet-side-plus
herdr-app check ~/.config/herdr-app/mods/sheet-pane-id
herdr-app status
```

<details>
<summary>中文说明</summary>

# herdr-main-plus

基于 [Herdr](https://herdr.dev) 原生 `main` 布局克隆改造的个人增强版布局：保留双区侧边栏（彩色字母方块 `Spaces` + 支持状态/空间切换与子线程缩进的 `Agents`），同时把会话列表升级为双行卡片，补全未上报状态的 Agent 终端、默认展开 `Idle`、显示 `[tN]` 终端编号徽标并绑定 `Alt+F` 快捷搜索。

## 相比原生 `main` 的增强项

- **补全全部 Agent 会话（`mods/sheet-side-plus/agents.js`）**：合并 `agents()` 与 `panes()` 中所有 Agent 终端（`p.program.agent || p.app`），即使当前 `status: null` 也不会在侧栏消失。
- **双行会话卡片**：在 `Priority` 与 `Pinned` 分组下，第 1 行展示完整会话标题，第 2 行展示文件夹图标、Space 名称与终端编号（`tN`），同时保留 `├` / `└` 子线程缩进树及右上角 `Grouped by space` 视图切换。
- **`Idle` 分组默认展开**：首次打开默认展开空闲会话（`localStorage` 键 `idle.open.v2`），方便随时回点接续。
- **默认彩色字母方块（`layouts/main-plus.json`）**：将 `space_marks` 默认值设为 `"letter"`。
- **窗格顶栏 `[tN]` 徽标（`mods/sheet-pane-id/main.js`）**：在每个分屏窗格标题右侧显示 `p.terminal` 短号，方便跨终端派单与 `hc` 定位。
- **`Alt+F` 快捷搜索（`keys.json`）**：在 `layout:main-plus` 下绑定 `Alt+F`，若已安装 `tahadx/workspace` 的 `agents-list` 则直接呼出树形搜索浮窗，否则自动回退到原生 `app.palette`。

## 安装方式

依赖 Herdr 桌面端（`herdr-app`）自带的 `sheet-side`、`pane` 与 `workspace-chrome` 资源。

```sh
git clone https://github.com/wycocoyu/herdr-main-plus.git
cd herdr-main-plus
chmod +x install.sh
./install.sh
herdr-app do layout.switch --name main-plus
```

安装后校验命令：

```sh
herdr-app check ~/.config/herdr-app/mods/sheet-side-plus
herdr-app check ~/.config/herdr-app/mods/sheet-pane-id
herdr-app status
```

</details>
