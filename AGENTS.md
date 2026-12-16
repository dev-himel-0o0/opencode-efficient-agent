# Repository Guidance

Read `PROJECT_CONTEXT.md` for product constraints. This is a Node.js 20+ TypeScript ESM package built as an OpenCode V2 server plugin.

## Commands

- Install dependencies: `npm install`
- Build: `npm run build`
- Type-check production and tests: `npm run typecheck`
- Run all tests: `npm test`
- Run one test file: `npm test -- test/routing.test.ts`
- Check the package contents: `npm pack --dry-run`

Tests use Vitest. Test files live under `test/`; production TypeScript lives under `src/`.

## Architecture

- `src/index.ts` wires the router into the official `@opencode/plugin` SDK. `experimental.model.resolve` routes only the `efficient` agent. The agent is declared in OpenCode config and uses the `opencode/auto` seed to select dynamically from the current `opencode` model catalog; the hook can only switch models within the starting provider.
- `src/analyze-prompt.ts` derives a deterministic task profile from text and image attachment MIME types.
- `src/model-catalog.ts` maps OpenCode model metadata into the routing model shape.
- `src/routing.ts` filters eligible models, ranks by required capabilities/context/declared variants, and selects a declared variant only when its ID matches a recognized effort label.
- Route results are cached per session and latest user-message ID so repeated model resolutions for one prompt stay consistent. Build and Plan are untouched.

## Conventions and Constraints

- Keep strict TypeScript options enabled, including `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noUnusedLocals`, and `noUnusedParameters`.
- Never use the `any` type anywhere in this project. Use explicit types, generics, `unknown` with narrowing, or accurate interfaces instead.
- Use only documented `@opencode/plugin` V2 APIs. The model-resolution hook is experimental and may require a compatible OpenCode release.
- Route exclusively to enabled chat models from provider `opencode`. A model is considered free only when every reported cost tier explicitly reports zero input, output, cache-read, and cache-write costs; missing pricing is ineligible.
- The `opencode/auto` seed is a routing sentinel, not an eligible model. Every selected model must still pass the live free-model and capability checks.
- Match tool and image needs only from reported model capabilities. Do not infer model quality/capabilities from names.
- Fallback is preflight-only. Do not claim that provider/rate-limit failures automatically switch models; the documented retry hook does not guarantee another model resolution.
- If there is no suitable verified free model or the `efficient` agent is missing from config, surface an explicit error. Never route to a paid model as a fallback.
- Update README behavior/configuration details when changing supported routing or installation behavior.
