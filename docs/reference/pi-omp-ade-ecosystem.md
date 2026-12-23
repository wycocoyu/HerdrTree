# Pi / OMP / ADE 开源项目参考

本文为 HerdrTree 的产品与架构参考，记录 Pi、OMP、PI-Desktop、Pi Roam、T3/Herdr 以及其他 Agentic Development Environment 项目的公开入口、规模、活跃度和可借鉴部分。

> 数据核对日期为 2026-12-23。Stars、Forks、最近推送时间和归档状态来自 GitHub 公共 API。Stars 会持续变化，表中数字用于横向判断，不作为固定排名。

## 阅读口径

- **很活跃**：最近 7 天内有 GitHub push。

- **活跃**：最近 30 天内有 GitHub push。

- **低活跃**：超过 30 天没有 GitHub push，或公开仓库缺少近期工程活动。

- **已归档**：GitHub 明确标记为 archived，继续使用前需要寻找替代主线。

- **可借鉴**：以 HerdrTree 的多 Agent 工作台为中心，记录界面、会话、Harness、插件和编排层可复用的机制。

## 一、Pi 与 OMP 主线

| 项目 | URL | Stars | Forks | 许可证 | 最近推送 | 活跃度 | 主要借鉴点 |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| Pi | [earendil-works/pi](https://github.com/earendil-works/pi) | 128,574 | 16,716 | MIT | 2026-12-23 | 很活跃 | Agent Engine、Pi Coding Agent、Durable、Chord、Pi Roam、插件与 Session Runtime |
| OMP | [can1357/oh-my-pi](https://github.com/can1357/oh-my-pi) | 41,818 | 5,009 | MIT | 2026-12-23 | 很活跃 | TUI、LSP、DAP、Subagent、Review、终端编码工作流、Tern 相关交互 |
| Pi Agent Desktop | [abcwyc/pi-agent-desktop](https://github.com/abcwyc/pi-agent-desktop) | 1,010 | 130 | MIT | 2026-12-22 | 很活跃 | Pi 桌面包装、Session 列表、Agent 工作区的轻量实现 |

### Pi

- 官方主线已经从历史的 `badlogic/pi-mono` 迁移到 [earendil-works/pi](https://github.com/earendil-works/pi)。

- Pi 是底层 Agent Runtime 和 SDK 生态，Pi Roam 位于同一仓库的 `apps/roam`。

- HerdrTree 适合借鉴 Pi 的 Session、Durable、Prompt Section、Context、Handoff 和 Plugin Facet 设计。

### OMP

- OMP 是 Pi 的增强型编码 Agent，重点在终端编码体验和工程能力。

- OMP 公开仓库包含 TypeScript 与 Rust 核心、LSP、DAP、Review、Subagent、TUI 和 Tern 交互测试。

- HerdrTree 适合借鉴 OMP 的终端级状态、Review 面板、任务派生和编码 Agent 交互。

### Pi Agent Desktop

- 这是一个规模较小的第三方 Pi 桌面项目，适合观察轻量桌面包装和 Session 展示方式。

- 它的 Stars 和 Forks 低于 Pi、PI-Desktop、T3 Code，适合作为补充样本，不适合作为主架构基线。

## 二、Pi Desktop 与 Pi 工作区项目

| 项目 | URL | Stars | Forks | 许可证 | 最近推送 | 活跃度 | 主要借鉴点 |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| PI-Desktop | [vastsa/PI-Desktop](https://github.com/vastsa/PI-Desktop) | 8,692 | 894 | LGPL-3.0 | 2026-12-23 | 很活跃 | 桌面工作区、持久 Session、Plan、Goal、PTC、Worker Session、插件市场、面板和 WebUI |
| Pi Roam | [pi/apps/roam](https://github.com/earendil-works/pi/tree/main/apps/roam) | 128,574 | 16,716 | 以 Pi 主仓为准 | 2026-12-23 | 很活跃 | Server、每 Session Worker、Durable Harness、Context、Handoff、MCP、VCS 与可扩展 Rail |
| PI Desktop 网站 | [pi-desktop.com](https://pi-desktop.com/) | — | — | 以项目仓库为准 | — | 以仓库为准 | 产品入口和桌面应用定位参考 |

### PI-Desktop

PI-Desktop 是当前最值得对比的 Pi 桌面项目之一。它在 Pi Agent Engine 上增加了完整桌面平台能力。

README 公开列出的能力包括：

- Project、Session、Agent、Work 四层工作区

- Subagent 与长期 Worker Session

- Plan、Goal、PTC

- Session 分支、归档、搜索和恢复

- Plugin、Panel、Floating Widget、MCP、Service、Message Bus

- 多模型与自定义 Gateway

- LAN WebUI

- Claude Code、Codex、OpenCode、Pi 本地 Session 导入

HerdrTree 值得借鉴的部分包括：

- `Project → Session → Agent → Work` 的对象层次

- Worker Session 的长期任务呈现

- Plan / Goal 模式

- 工作区右侧 Work Panel

- 插件从 Agent 能力扩展到桌面面板和后台服务

PI-Desktop 的 LGPL-3.0 许可证需要单独注意。HerdrTree 直接复用机制时，先检查具体代码文件和许可证边界。

### Pi Roam

Pi Roam 是 Pi 官方的桌面与浏览器工作区。它的重点在 Pi 自身的 Server、Session Worker、Durable Harness 和插件系统。

HerdrTree 可以参考：

- 每个 Session 一个 Worker

- Harness 的 Worker、Server、Web 三层 Facet

- Context Search、Read、Compaction 和 Handoff

- Session Transcript 与恢复

- Agent Tools、Prompt Sections、Hooks、Tasks

Pi Roam 的侧栏扩展适合做 Pi 内部 UI。HerdrTree 负责的是多个外部 Agent 终端的统一工作台，两者作用域不同。

## 三、T3、Herdr 与工作台布局

| 项目 | URL | Stars | Forks | 许可证 | 最近推送 | 活跃度 | 主要借鉴点 |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| T3 Code | [pingdotgg/t3code](https://github.com/pingdotgg/t3code) | 108,883 | 18,080 | MIT | 2026-12-23 | 很活跃 | 桌面编码工作区、Session、Agent、文件与任务工作流 |
| Herdr T3 code | [dogebonker/herdr-t3-code](https://github.com/dogebonker/herdr-t3-code) | 1 | 1 | Apache-2.0 | 2026-11-03 | 低活跃 | Herdr T3 风格侧栏、Session 分区和布局基线 |
| Herdr T3 | [JinJieBeWater/herdr-t3](https://github.com/JinJieBeWater/herdr-t3) | 214 | 23 | Apache-2.0 | 2026-12-11 | 活跃 | Inbox 降噪、右侧 Diff Review、文件树和 T3 风格布局 |
| Tremor | [vib-z/tremor](https://github.com/vib-z/tremor) | 16 | 0 | 未声明 | 2026-12-08 | 活跃 | shadcn 风格、结构化聊天、Factory 地图、辅助编排视图 |
| HerdrTree | [wycocoyu/HerdrTree](https://github.com/wycocoyu/HerdrTree) | 1 | 0 | MIT | 2026-12-22 | 很活跃 | `herdr.group`、`agy.cid`、Lead 需求树、Space、Focus、全量 Session 和中文交互 |

### T3 Code

T3 Code 是大型开源桌面编码工作区项目，适合作为产品级 UI 和 Session 体验参考。

重点可借鉴：

- 项目与 Session 的主导航

- Agent 工作区与文件、Diff、任务状态联动

- 桌面编码产品的整体信息架构

- 多会话切换与任务持续性

### Herdr T3 code

这是 Herdr 生态中的 T3 风格布局基线。HerdrTree 已经基于它继续改造，因此更适合做历史参考，不建议重新从它开一个平行主线。

### Herdr T3

这个项目适合参考：

- Inbox 与 Settle 的注意力管理

- 右侧 Diff Review

- 文件树和工作区辅助面板

- 更接近桌面 IDE 的内容布局

### HerdrTree

HerdrTree 已经完成的特色包括：

- 双形态 Space 切换

- Lead / 需求折叠树

- `herdr.group`、`agy.cid` 和父子终端聚合

- 全量会话补全

- 会话搜索

- 文件夹和分支自动命名

- 中文 Focus 交互

- `[tN]` 终端标识

它应当作为 Herdr 侧的主参考和主实现，而不是继续分裂成多个 T3 fork。

## 四、其他开源 ADE 参考

| 项目 | URL | Stars | Forks | 许可证 | 最近推送 | 活跃度 | 借鉴方向 |
| --- | --- | ---: | ---: | --- | --- | --- | --- |
| Zed | [zed-industries/zed](https://github.com/zed-industries/zed) | 97,417 | 12,239 | GitHub 未识别 SPDX | 2026-12-23 | 很活跃 | 原生编辑器、Agent Panel、ACP、协作与性能 |
| Cline | [cline/cline](https://github.com/cline/cline) | 72,304 | 8,217 | Apache-2.0 | 2026-12-21 | 活跃 | VS Code Agent、审批、MCP、浏览器和工具调用 |
| OpenHands | [OpenHands/OpenHands](https://github.com/OpenHands/OpenHands) | 96,147 | 12,941 | MIT | 2026-12-23 | 很活跃 | Autonomous Software Development、Runtime 隔离、浏览器和多步骤任务 |
| Continue | [continuedev/continue](https://github.com/continuedev/continue) | 36,720 | 5,652 | Apache-2.0 | 2026-12-20 | 活跃 | VS Code / JetBrains Agent、模型路由、Context Provider、插件能力 |
| Aider | [Aider-AI/aider](https://github.com/Aider-AI/aider) | 50,565 | 5,203 | Apache-2.0 | 2026-05-22 | 低活跃 | Terminal Pair Programming、Git 工作流、Repo Map |
| Goose | [aaif-goose/goose](https://github.com/aaif-goose/goose) | 58,083 | 6,837 | Apache-2.0 | 2026-12-22 | 很活跃 | Agent Extension、MCP、Provider、Desktop / CLI 统一工作流 |
| Void | [voideditor/void](https://github.com/voideditor/void) | 28,680 | 2,664 | MIT | 2026-12-23 | 很活跃 | 开源 AI Editor、模型替换、编辑器内 Agent |
| Roo Code | [RooCodeInc/Roo-Code](https://github.com/RooCodeInc/Roo-Code) | 24,219 | 3,448 | Apache-2.0 | 2026-05-15 | 已归档 | VS Code 多模式 Agent 设计，仅保留历史参考 |

### Zed

适合参考原生桌面编辑器、Agent Panel、ACP 和低延迟交互。它更偏编辑器与 Agent 融合，和 HerdrTree 的终端编排边界不同。

### Cline 与 Continue

适合参考 IDE 内 Agent 的审批、Context Provider、MCP 和模型配置。它们的主载体是 VS Code 或 JetBrains，不是独立多终端宿主。

### OpenHands

适合参考长任务 Agent、Runtime 隔离、浏览器操作、任务状态和 Autonomous Software Development。它的重点是任务执行平台，不是本地终端侧栏。

### Goose

适合参考开源的 Agent Extension、MCP 和多模型 Provider 体系。它的 Desktop、CLI 与插件边界对 HerdrTree 的平台化设计有参考价值。

### Aider

适合参考终端优先、Git 优先和 Repo Map。它的产品面较窄，但工程工作流非常直接。

### Void

适合参考开源 AI Editor 的模型替换和编辑器内 Agent 交互。

### Roo Code

GitHub 当前标记为 archived。保留它的历史设计可以，暂不作为新功能的活跃基线。

## 五、数量和优先级

本 reference 当前收录 **18 个正式项目**，另附 1 个产品网站入口和 2 个 GitHub 搜索入口。

### 第一优先级

1. [Pi](https://github.com/earendil-works/pi)

2. [OMP](https://github.com/can1357/oh-my-pi)

3. [PI-Desktop](https://github.com/vastsa/PI-Desktop)

4. [Pi Roam](https://github.com/earendil-works/pi/tree/main/apps/roam)

5. [T3 Code](https://github.com/pingdotgg/t3code)

6. [HerdrTree](https://github.com/wycocoyu/HerdrTree)

### 第二优先级

1. [Herdr T3](https://github.com/JinJieBeWater/herdr-t3)

2. [Zed](https://github.com/zed-industries/zed)

3. [OpenHands](https://github.com/OpenHands/OpenHands)

4. [Goose](https://github.com/aaif-goose/goose)

5. [Cline](https://github.com/cline/cline)

6. [Continue](https://github.com/continuedev/continue)

### 第三优先级

1. [Pi Agent Desktop](https://github.com/abcwyc/pi-agent-desktop)

2. [Aider](https://github.com/Aider-AI/aider)

3. [Void](https://github.com/voideditor/void)

4. [Tremor](https://github.com/vib-z/tremor)

5. [Herdr T3 code](https://github.com/dogebonker/herdr-t3-code)

6. [Roo Code](https://github.com/RooCodeInc/Roo-Code)

## 六、针对 HerdrTree 的借鉴矩阵

| HerdrTree 方向 | 首选参考 | 可借鉴内容 |
| --- | --- | --- |
| Agent Runtime | Pi | Durable、Session Worker、Prompt Section、Handoff |
| 终端编码能力 | OMP | LSP、DAP、Review、Subagent、编码 TUI |
| 桌面工作区 | PI-Desktop | Project / Session / Worker、Panel、Plugin、Plan / Goal |
| Pi 原生桌面 | Pi Roam | Pi Server、Session Worker、Context、MCP、Rail Plugin |
| 大型桌面编码 UI | T3 Code | Project、Session、Diff、文件和任务导航 |
| Herdr 侧栏 | HerdrTree | Space、Lead 树、Focus、全量会话、中文交互 |
| 注意力管理 | Herdr T3 | Inbox、Settle、后台任务降噪 |
| 原生编辑器 | Zed | Agent Panel、ACP、性能、协作 |
| IDE Agent 审批 | Cline | 工具审批、MCP、浏览器工具 |
| 长任务执行 | OpenHands | Runtime 隔离、浏览器、多步骤任务状态 |
| Extension 生态 | Goose | Agent Extension、MCP、Provider、插件边界 |
| Repo Map | Aider | Git 优先、仓库地图、终端交互 |

## 七、当前判断

- **HerdrTree 不需要重新 fork T3 code**。它已经吸收了 T3 code，并增加了 Herdr、Lead、Space、Focus 和多终端能力。

- **PI-Desktop 不应直接嵌入 HerdrTree**。它更适合作为 Pi 桌面工作区和插件平台的参考。

- **Pi 与 OMP 是最重要的底层参考**。前者提供 Agent Runtime 和 Harness，后者提供编码 Agent、LSP、DAP、Review 和终端交互。

- **T3 Code、Zed、OpenHands、Goose 是四个外部 ADE 参考样本**。它们分别代表大型桌面编码 UI、原生编辑器、长任务执行平台和插件化 Agent 平台。

- **Roo Code 已归档**。它保留为历史设计样本，不作为新的活跃依赖。

- **Tern 的 GitHub 仓库暂未核实**。搜索结果返回过 `stencil-labs/tern`，但 GitHub 公共 API 当前返回 404，因此没有把它列入正式项目计数。

## 资料来源

- Pi 官方仓库：[earendil-works/pi](https://github.com/earendil-works/pi)

- OMP 仓库：[can1357/oh-my-pi](https://github.com/can1357/oh-my-pi)

- PI-Desktop 仓库：[vastsa/PI-Desktop](https://github.com/vastsa/PI-Desktop)

- T3 Code：[pingdotgg/t3code](https://github.com/pingdotgg/t3code)

- HerdrTree：[wycocoyu/HerdrTree](https://github.com/wycocoyu/HerdrTree)

- Herdr T3：[JinJieBeWater/herdr-t3](https://github.com/JinJieBeWater/herdr-t3)

- Pi Agent Desktop：[abcwyc/pi-agent-desktop](https://github.com/abcwyc/pi-agent-desktop)

- Zed：[zed-industries/zed](https://github.com/zed-industries/zed)

- Cline：[cline/cline](https://github.com/cline/cline)

- OpenHands：[OpenHands/OpenHands](https://github.com/OpenHands/OpenHands)

- Continue：[continuedev/continue](https://github.com/continuedev/continue)

- Aider：[Aider-AI/aider](https://github.com/Aider-AI/aider)

- Goose：[aaif-goose/goose](https://github.com/aaif-goose/goose)

- Void：[voideditor/void](https://github.com/voideditor/void)

- GitHub 项目搜索：[Pi Desktop](https://github.com/search?q=pi-desktop&type=repositories)

- GitHub 项目搜索：[Pi Coding Agent Desktop](https://github.com/search?q=pi-coding-agent+desktop&type=repositories)

---

## 维护说明

- Stars、Forks、最近推送时间和归档状态属于动态字段，重新调研时应以 GitHub 页面或 API 当前值为准。

- 项目是否值得复用，应同时检查许可证、最近提交、Issue/PR 活跃度、核心维护者数量和代码边界。

- 没有核实的仓库不进入正式项目计数，只保留在「待核实」说明中。
