# HerdrTree 改造与演进记录

本文记录本仓库从最初 `herdr-main-plus` 起步、融合 `dogebonker/herdr-t3-code` 到更名为 **HerdrTree** 期间的全部设计决策、模块改造与已合入提交。

---

## 一、演进脉络总览

1. **起步基线（`2946b78` ~ `8921c3e`）**
   - 在原生双区布局基础上定制 `layouts/main-plus.json`、`mods/sheet-side-plus/` 与 `mods/sheet-pane-id/`
   - 试错多层深蓝与官方纯黑底后，收敛为亮灰蓝暗色护眼底色（`#272b33` / `#2d323b`）
2. **中立需求归组协议（`5bfb9c6` ~ `baf5798`）**
   - 先落地 `agy.cid` 需求折叠树，再抽象出通用跨端技能 `skills/herdr-task-group/` 与 `herdr-group-tag` CLI
   - 让外置主控（Antigravity）与终端内 Lead（OMP、Codex、Pi）按统一标签聚合成树
3. **融合 `herdr-t3`（`5b1a004` ~ `b6fe04a`）**
   - 引入 `mods/t3-*`、`layouts/herdr-t3.json` 与 `themes/herdr-t3.json`，并移除后台额度轮询 `t3-limits`
   - 完成侧栏与右键菜单中文汉化、顶部双形态工作区切换器与 `Focus` 列表联动
4. **更名打磨与界面收口（`8e71391` ~ `a86c8d5`）**
   - 仓库改名为 `HerdrTree`，建立代码渲染白底截图流水线与默认中文 `README.md`
   - 完成 PR `#2`（`运行中` 分组置顶）与 PR `#3`（移除顶部横向会话 Tab 条）

---

## 二、核心模块与功能改动清单

### 1. 布局、配色与安装体系

- **`layouts/herdr-t3.json` 与 `layouts/main-plus.json`**：双布局并存安装，同时为两套布局的 `keys.json` 绑定 `Alt+F` 全局树形搜索
- **`themes/herdr-t3.json`**：调整护眼亮灰蓝配色，避免纯黑或过重深底带来的高对比压迫感
- **`install.sh`**：一键同步布局、主题、全部 Mod 与按键映射至 `~/.config/herdr-app/`，同时将 `herdr-group-tag` 与 `herdr-task-group` 软链至 `~/.local/bin/` 及 Agent 技能目录

### 2. 工作区双形态切换器（`mods/t3-spaces/main.js`）

- **收起态**：顶部展示 `全部`、前 8 个工作区名称胶囊与 `+N ⌄` 展开钮，按真实换行行数自动 `layout.resize` 收紧高度
- **展开态**：切换为两列等宽卡片网格，展示项目 Favicon 或彩色字母方块以及标签页数量
- **双向联动**：左键单选、Shift 多选与 `搜索 Space…` 浮窗选定态实时同步过滤下方 `Focus` 会话列表

### 3. 主从折叠树、全量会话与中文交互（`mods/t3-focus/main.js`、`mods/t3-chrome/main.js`）

- **全量会话补全**：合并 `agents()` 与 `panes()` 中的 Agent 终端，保留处于空闲态的会话，不再漏展示
- **Lead / 需求折叠树**：自动聚合 `herdr.group`、`agy.cid` 与 `hc run --bg` 的父子终端，渲染带数量折叠钮的树形卡片
- **`运行中` 置顶（PR `#2`）**：修复 `运行中` 分组错位到 `活跃` 下方的问题，调整至 `#focus-list` 最顶部并默认展开
- **中文交互菜单**：完成侧栏标题、筛选器、设置入口以及右键菜单（标为未读、引用、置顶、收起、6 档延后提醒）的全中文适配

### 4. 精简极简顶栏（`mods/t3-tabs/main.js`，PR `#3`）

- **去掉顶部会话 Tab**：移除 `#tab-scroll` 横向会话胶囊、单项渲染 `item()`、Tab 拖拽与右键菜单以及滚轮切 Tab 行为，让所有会话统一由左侧边栏管理
- **保留顶栏骨架**：中间改用弹性拖拽留白 `#tab-spacer`，保留 `40px` 左右齐平高度、侧栏隐藏恢复钮（`sidebarToggle`）、单 Agent 视图条（`agentBar`）以及 `Files` / `Changes` 面板入口与状态记忆（`syncPanel`）

### 5. 窗格徽标、文档与截图工具链

- **窗格 `[tN]` 徽标**：在 `mods/t3-pane/main.js` 与 `mods/sheet-pane-id/main.js` 窗格头部展示紫色 `[tN]` 编号徽标
- **自动化截图（`tools/render-assets.mjs`、`tools/render-html-png.swift`）**：基于白底主题通过代码生成 `docs/assets/*.png` 文档预览图，供 `README.md` 展示

---

### 6. 工作区胶囊态退役（`mods/t3-spaces/main.js`）

- **删除收起态胶囊流**：移除 `全部` + 前 8 胶囊 + `+N` 展开/收起双形态与 `workspace-chips-wrap` 自适应行高逻辑，双列工作区卡片网格改为默认常驻
- **新增「工作区层」设计开关**：面板底部一行持久化开关（`localStorage` `spaces.layerOn`），关闭后整层收起为 30px 开关条；关闭期间若筛选仍生效，出现「筛选中 · 清除」一键复位
- **布局配套**：`layouts/herdr-t3.json` 的 `focus-spaces` 最小高度由 `76` 降至 `30`，允许隐藏态真正收起

### 7. `~` 空间名实时修正（`space-icon.js` `spaceLabel`）

- **问题**：Herdr 核心空间名是创建时的静态快照——终端后来 cd 进项目目录，空间名仍停在 `~`，Focus 卡头部 `~` 与 meta 行真实 `~/workspaces/ht` 自相矛盾
- **修法**：展示层统一走 `spaceLabel(name, cwd, homeDir)`——空间名为 `~` 且该终端 cwd 在家目录之下时，Focus 卡头、t3-agents 行与工作区卡片一律改显 cwd 末段（如 `ht`），纯展示修正不动核心命名
- **同步**：`space-icon.js` 新增第 4 份拷贝进 `t3-agents`，`check-icons.cjs` 断言副本数升为 4 并补 6 条 `spaceLabel` 单测

### 8. Focus 右键重命名与删除会话（`mods/t3-focus/main.js`）

- **重命名**：右键菜单新增「重命名」，菜单原位换成预填当前标题的输入框，提交写入终端 `herdr.alias` 标签——该标签在四端共用 `name.js` 中优先于 `pi.session`、手动 Tab 命名与终端标题，清空则交还自动命名
- **删除会话**：右键菜单新增「删除会话」，两段确认（首次点击武装为「确认删除会话？」，3 秒未确认自动解除）；执行 `hc kill` 杀程序 + `hc rm` 移除终端记录 + `pane.close` 关窗格，空间被掏空时复用清理逻辑补一个全新 shell 并保持当前视图
- **测试修缮**：`check-focus.cjs` 弃用恒返回 address 的 namer mock，改为内联真实 `name.js`；`check-sidebar.cjs` 基线红修复（中文文案断言对齐 + 退役横向 Tab 条与拖拽编排两段上游过期块 + 图标存在性改核 Herdr 安装目录）

---

## 三、关键提交与 PR 索引

| 提交 / PR | 类型 | 核心内容 |
| :--- | :--- | :--- |
| `2946b78` ~ `8921c3e` | 布局基线 | 初始化 `main-plus` 与 `[tN]` 徽标并锁定灰蓝配色 |
| `5bfb9c6` ~ `baf5798` | 归组协议 | 支持 `agy.cid` 树形归组并内置 `herdr-task-group` 技能 |
| `5b1a004` | 布局融合 | 落地 `herdr-t3` 布局，剔除 `t3-limits` |
| `855e40c` ~ `b6fe04a` | 体验增强 | 侧栏全面汉化，新增顶部双形态工作区切换器 |
| `8e71391` ~ `d48c291` | 文档截图 | 切换默认中文 `README.md` 与白底代码生成截图 |
| `7bb3732`（PR `#2`） | 问题修复 | `运行中` 分组移至列表顶部并默认展开 |
| `a86c8d5`（PR `#3`） | 顶栏精简 | 移除顶部横向会话 Tab，统一在侧栏收纳切换 |

---

## 四、单测与实机检查入口

仓库当前维护以下测试与校验命令（已覆盖 40 项 JS 单测、图标与窗格校验、Python CLI 单测及实机检查）：

```sh
node --test mods/t3-tabs/check-tabs.cjs mods/t3-spaces/check-switcher.cjs mods/t3-focus/check-focus.cjs mods/t3-theme/check-theme.cjs mods/t3-system/check-system.cjs
node mods/t3-spaces/check-icons.cjs && node mods/t3-pane/check-pane.cjs
python3 -m unittest discover -s tests -p "test_*.py" -v
herdr-app check ~/.config/herdr-app/mods/t3-tabs
herdr-app status
```
