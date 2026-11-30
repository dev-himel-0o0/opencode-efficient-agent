---
name: opencode-plugin-dev
description: Scaffold, build, hook, and test custom OpenCode plugins using TypeScript and @opencode-ai/plugin.
---

## Architecture & Packages

- **Core SDKs:** Use `@opencode-ai/plugin` (or `@opencode/plugin`) alongside `@opencode-ai/sdk` and `zod` for typed tool schemas.
- **Plugin Targets:**
  - **Server (`./server`):** Custom tools, lifecycle hooks, auth providers, agents, and commands.
  - **TUI (`./tui`):** Terminal UI commands, routes, slots, and custom Markdown renderers (`@opencode/plugin/tui`).
  - **GUI (`./gui-experimental`):** Desktop panels and settings pages (`@opencode/plugin/gui`).

## Workflow

1. **Scaffold:** Initialize a TypeScript package (prefer `opencode-` prefix for npm distribution) with `references/plugin-template.ts`.
2. **Define Tools & Hooks:**
   - Wrap custom agent tools with `tool({ description, args, execute })` using `tool.schema` (Zod) for arguments.
   - Use lifecycle hooks (`chat.message`, `chat.params`, `permission.ask`) and tool execution hooks (`before` / `after`) to intercept behavior.
   - Access project state and shell utilities via the `ctx` (Context API) parameter.
3. **Register Locally:** Place local scripts directly in `.opencode/plugins/` for auto-loading, or add the path/package to `opencode.json`.
4. **Verify:** Run unit tests with `bun:test` using a mock context, and verify loading via `opencode --verbose`.
