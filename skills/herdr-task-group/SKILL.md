---
name: herdr-task-group
description: Group multi-agent Herdr terminals into collapsible requirement trees via herdr.group labels, supporting both external orchestrators (AGY, Claude Desktop) and in-terminal Leads (OMP, Codex, Pi).
---

# Herdr Task & Lead Grouping (`herdr-task-group`)

Use this skill whenever dispatching multiple Herdr terminals for one task or requirement, whether from an external orchestrator (such as Antigravity / AGY) or from an agent running inside a Herdr terminal (`$HC_TERMINAL_ID`, such as OMP running GPT-6.3-Astra).

## Two Grouping Mechanisms (Use Both Cleanly)

| Origin | How Workers Spawn | How Herdr Sidebar Displays |
| :--- | :--- | :--- |
| **In-terminal short worker** (`$HC_TERMINAL_ID` set) | `hc run --bg --name <role> ...` + `hc wait --children all` | Native `├` / `└` process tree directly under the Lead terminal |
| **In-terminal visible tab** (`$HC_TERMINAL_ID` set) | Open tab (`herdr-app do tab.new` / `herdr-spawn --place tab`), then `herdr-group-tag <child_tN>` | Collapsible `herdr.group` requirement tree containing both Lead and child tabs |
| **External orchestrator** (e.g. AGY, `$HC_TERMINAL_ID` unset) | Open tab(s) (`herdr-app do tab.new` / `herdr-spawn`), then `herdr-group-tag <tN>` | Collapsible `herdr.group` requirement tree grouping all tabs dispatched from that session |

## Quick Commands

### 1. External Orchestrator (AGY / Script)

`herdr-group-tag` auto-reads `ANTIGRAVITY_CONVERSATION_ID` and looks up the conversation title locally:

```sh
herdr-group-tag t12j t12r
```

For non-AGY orchestrators, pass `--group` and `--title` explicitly:

```sh
herdr-group-tag --group "req-auth-refactor" --title "Auth Refactor" t12j t12r
```

### 2. In-Terminal Lead (OMP / GPT-6.3-Astra / Claude / Codex)

Check whether you are inside Herdr (`[ -n "$HC_TERMINAL_ID" ]`):

- **Lightweight read-only or quick child tasks**: stay on native `hc`:

  ```sh
  hc run --bg --name review --cwd "$PWD" reviewer "Review diff; report via hc send $HC_TERMINAL_ID"
  hc wait --children all
  ```

- **Full visible tabs (long coding or cross-model tasks)**: tag each spawned child tab with `herdr-group-tag`, which auto-binds `$HC_TERMINAL_ID` and its current tab title to the same `herdr.group`:

  ```sh
  herdr-group-tag t12x t12y
  ```

  `herdr-group-tag` tags both `$HC_TERMINAL_ID` (the Lead) and the child tabs (`t12x`, `t12y`) so they collapse together in the `main-plus` sidebar.
