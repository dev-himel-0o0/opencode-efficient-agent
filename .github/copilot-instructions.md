# Copilot Repository Instructions

Read [AGENTS.md](../AGENTS.md) for the repository's full architecture, constraints, and conventions. Read `PROJECT_CONTEXT.md` before making product-level changes.

## Commands

- `npm run build`
- `npm run typecheck`
- `npm test`
- Single test file: `npm test -- test/routing.test.ts`
- Package contents: `npm pack --dry-run`

## Routing Invariants

- Use the `@opencode/plugin` V2 SDK; route only the `efficient` agent through the experimental `experimental.model.resolve` hook.
- Configure Efficient with the `opencode/auto` routing seed; the hook cannot switch providers, and every selected model must be verified free from live metadata.
- Only select enabled chat models from provider `opencode` whose every reported cost tier explicitly has zero input/output/cache costs. Missing price data is not free.
- Require reported tool/image capability when the prompt needs it. Select reasoning variants only from declared IDs; do not infer capabilities from model names.
- Cache the chosen model per session and user-message ID. Do not modify Build, Plan, or OpenCode's default agent.
- Fallback is preflight-only; do not promise automatic switching after provider or rate-limit failures.
- Keep failures explicit when Efficient is unconfigured or no verified eligible model supports a request.
