# Copilot Repository Instructions

## Project

This repository is an in-progress TypeScript OpenCode V2 plugin package. The intended third primary agent is named `Efficient`; it analyzes prompts and routes them to suitable zero-cost models exposed by OpenCode's `opencode` provider. The package is distributed as `opencode-efficient-agent`.

Read `PROJECT_CONTEXT.md` before implementation work. It defines the product responsibilities and constraints that source files must satisfy.

## Current Worktree

The checkout contains only package and configuration files plus documentation. `src/`, test sources, test configuration, and compiled output do not exist yet. Do not invent modules or a new public API. Implement only requested features and follow the incremental architecture described below.

## Build, Test, and Type Check

- Install dependencies: `npm install`
- Build: `npm run build`
- Full type check: `npm run typecheck`
- Test: `npm test`
- Run the built entry point: `npm start`

The scripts are not currently runnable:

- `npm run build` fails because `tsconfig.json` includes `src/**/*.ts` but `src/` is absent.
- `npm test` fails because `tsconfig.test.json` is missing. Once restored, it will compile tests to `dist-test/test` and run `node --test dist-test/test`.
- `npm run typecheck` fails for the missing source and test TypeScript configuration.

There is no established single-test command yet. Do not present a filtering example as supported until test infrastructure exists. After source/tests are present, use the narrowest relevant TypeScript or test command and keep test compilation separate from the production build.

## Architecture

The intended plugin separates routing concerns rather than modifying the behavior of OpenCode's existing Build or Plan agents:

- prompt analysis determines task type, complexity, and reasoning needs;
- model discovery reads only the `opencode` provider and filters to verified free models;
- capability matching considers coding, reasoning, tool calling, vision, and context limits only when the SDK exposes those facts;
- ranking selects the best eligible model for the prompt;
- variant selection chooses only a variant explicitly supported by that model;
- fallback replaces unavailable or rate-limited candidates with another eligible free model.

Routing decisions apply only when `Efficient` is active and must remain consistent throughout one request execution.

## Repository Conventions

- Use strict TypeScript, ESM, and Node.js 20 or newer.
- Preserve `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`, and `verbatimModuleSyntax`.
- Keep dependencies minimal; do not add a framework or test dependency until implementation requires it.
- Use only documented OpenCode V2 Plugin SDK APIs. Do not assume model capabilities or reasoning variants that are not reported by the SDK/provider.
- Select only free models from the `opencode` provider. Never deliberately fall back to a paid model.
- Do not expand scope beyond an explicitly assigned task.
- Place implementation TypeScript under `src/` so the existing `tsconfig.json` include pattern is valid.
- Before changing routing behavior, inspect the relevant implementation and tests.
