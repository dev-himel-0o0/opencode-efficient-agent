# opencode-efficient-agent

**Intelligent free-model routing for OpenCode.**

## What We Are Building

We are developing an open-source OpenCode plugin that introduces a third primary agent named **Efficient**, alongside the existing Build and Plan agents.

Efficient automatically analyzes user prompts and selects the most suitable free AI model and its supported reasoning variant for the requested task.

Users simply select Efficient and submit their prompts. The plugin handles model selection automatically.

## Core Responsibilities

1. **Prompt Analysis:** Understand the task type, complexity and reasoning requirements of each incoming prompt.

2. **Free Model Discovery:** Dynamically discover available models from OpenCode's `opencode` provider and identify verified zero-cost models.

3. **Capability Matching:** Evaluate model capabilities, including coding, reasoning, tool calling, vision and context limits.

4. **Model Ranking:** Rank eligible free models and select the most suitable candidate for the task.

5. **Variant Selection:** Automatically select an appropriate supported reasoning variant.

6. **Preflight Selection:** Choose from currently available eligible free models before request execution. Do not promise runtime switching after provider failures or rate limits unless OpenCode exposes a documented hook that guarantees it.

## Technical Requirements

- TypeScript with strict type checking.
- OpenCode V2 Plugin SDK.
- Node.js and npm.
- Modular and maintainable architecture.
- Minimal dependencies.
- Automated testing with Vitest.
- Use official OpenCode APIs.

## Important Constraints

- Only use free models from the `opencode` provider.
- Never intentionally select paid models.
- Configure Efficient with an enabled, verified free model from the `opencode` provider so model resolution can safely switch among that provider's candidates.
- Automatic routing must only apply when Efficient is active.
- Do not interfere with Build or Plan.
- Never assume unsupported model capabilities or variants.
- Keep routing decisions consistent throughout request execution.
- Never fall back to a paid model. Runtime failover after rate limits is not part of the current supported behavior.
- Prefer lightweight deterministic prompt analysis.
- Do not invent undocumented APIs.

## Project Information

- Project: `opencode-efficient-agent`
- Agent name: `Efficient`
- npm package: `opencode-efficient-agent`
- Source code: GitHub
- Distribution: npm
- License: MIT

## Development Approach

The project is developed incrementally.

The project owner makes architecture and engineering decisions. AI coding agents implement only explicitly assigned tasks.

Before modifying code, inspect the relevant existing implementation. Follow established conventions, avoid unnecessary dependencies and run appropriate tests and type checks.

Do not independently expand the scope or implement features that have not been requested.

**Product goal: The right free model for every task, automatically.**
