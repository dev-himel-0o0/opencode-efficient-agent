# Repository Guidance

## Project

This repository is an in-progress TypeScript OpenCode V2 plugin package. The intended third primary agent is named `Efficient`; it should analyze a prompt and route it to a suitable zero-cost model exposed by OpenCode's `opencode` provider. The package is distributed as `opencode-efficient-agent`.

Read `PROJECT_CONTEXT.md` before implementation work. It defines the product responsibilities and constraints that source files must satisfy.

## Current Worktree

The checkout currently contains only package and configuration files plus documentation; `src/`, test sources, test configuration, and compiled output do not exist yet. Do not invent modules or a new public API when none exist. Implement only requested features and follow the incremental architecture described below.

## Commands

- Install dependencies: `npm install`
- Build: `npm run build`
- Full type check: `npm run typecheck`
- Test: `npm test`
- Run the built CLI entry point: `npm start`

`npm run build` currently fails because `tsconfig.json` expects `src/**/*.ts` and no source files exist yet.

`npm test` currently fails first because `tsconfig.test.json` is missing. The script also compiles test sources to `dist-test/test` and runs `node --test dist-test/test`; no single-test command is usable until test sources and `tsconfig.test.json` are added. `npm run typecheck` similarly fails because `src/` and `tsconfig.test.json` are missing.

After implementation exists, use the narrowest relevant check: `npx tsc --noEmit` for source-only type checking and `npm test -- --test-name-pattern="<pattern>"` only if the test setup and Node test runner support forwarding that option. The repository does not currently establish a single-test convention.

## Architecture

The intended plugin separates routing concerns rather than modifying the behavior of OpenCode's existing Build or Plan agents:

- prompt analysis determines task type, complexity, and reasoning needs;
- model discovery reads only the `opencode` provider and filters to verified free models;
- capability matching considers coding, reasoning, tool calling, vision, and context limits only when the SDK exposes those facts;
- ranking selects the best eligible model for the prompt;
- variant selection chooses only a variant explicitly supported by that model;
- fallback replaces unavailable or rate-limited candidates with another eligible free model.

The routing decision belongs to the `Efficient` agent path and must remain consistent for one request execution. It must not change routing when Build or Plan is active.

## Key Conventions

- Use strict TypeScript, ESM, and Node.js 20 or newer.
- Preserve `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, and `verbatimModuleSyntax`.
- Keep dependencies minimal; do not add a framework or test dependency until the implementation actually requires it.
- Use only documented OpenCode V2 Plugin SDK APIs. Do not assume model capabilities or reasoning variants that are not reported by the SDK/provider.
- Select only free models from the `opencode` provider. Never deliberately fall back to a paid model.
- Do not expand scope beyond an explicitly assigned task.
- When adding source, place TypeScript under `src/` so the existing `tsconfig.json` include pattern is valid.
- Before changing routing behavior, inspect the relevant existing implementation and tests if present.
