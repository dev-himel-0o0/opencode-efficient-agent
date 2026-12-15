# OpenCode Efficient Agent

[![npm version](https://img.shields.io/npm/v/opencode-efficient-agent.svg)](https://www.npmjs.com/package/opencode-efficient-agent)
[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node.js 20+](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](https://nodejs.org)

**The right free model for every task, automatically.**

Efficient is an OpenCode plugin that adds a primary agent named **Efficient**. It reads each prompt, works out what the task needs, and routes the request to the most suitable verified free model from the `opencode` provider. Build, Plan, and your default agent stay exactly as they are.

## Why Efficient?

- **No more manual model picking.** Select Efficient once and keep working. It chooses a model for every new prompt.
- **Free means verified free.** A model is eligible only when every reported cost tier is explicitly zero: input, output, cache read, and cache write. Missing pricing makes a model ineligible.
- **Matched to the task.** Coding and action-oriented prompts are matched to tool-capable models, image prompts to vision-capable models, and complex prompts prefer a matching reasoning variant and a larger context window.
- **No silent paid fallback.** If no eligible model fits, Efficient stops with a clear error instead of quietly using a paid or incompatible model.
- **Your workflow stays intact.** Routing runs only while Efficient is the active agent.

## Quick start

### 1. Install the plugin

```sh
opencode plugin add opencode-efficient-agent
```

### 2. Register the agent

Add the following to your global OpenCode config (`~/.config/opencode/opencode.json` or `opencode.jsonc`) to use Efficient in every project. To limit it to one project, add the same block to that project's `opencode.jsonc`.

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "agents": {
    "efficient": {
      "mode": "primary",
      "description": "Automatically routes requests to a suitable free model.",
      "model": "opencode/auto"
    }
  }
}
```

`opencode/auto` is a routing seed, not a fixed model. Efficient reads the live model catalog on each new request, so it is never pinned to a free model that may later become unavailable. Model resolution stays within the `opencode` provider.

> **Note:** Installing the plugin and registering the agent are separate steps. Avoid configuring both the installed package and a local `./` plugin path in the same project, or Efficient may load twice.

### 3. Select Efficient

Start OpenCode, open the agent picker with `/agents` (or press **Ctrl+X**, then **A**), and choose **Efficient**. Submit prompts as usual.

## How routing works

For each new prompt, Efficient:

1. Reads the prompt text and any image attachments.
2. Profiles the task: type (coding, analysis, writing, visual, or general), complexity, and whether it needs tools or vision.
3. Filters the live catalog to enabled `opencode` chat models with verified zero costs.
4. Keeps only models that report the required capabilities.
5. Ranks the remaining models and selects a supported reasoning variant when one matches the complexity.

The choice is cached for the current prompt and reused for the rest of that request, so routing stays consistent from start to finish. Efficient also updates the session's model selection so the composer shows the actual model and variant.

## What Efficient does not do

Efficient is a router, not a token compressor. It does not shorten prompts or directly reduce token usage; actual usage depends on your prompt, conversation context, and the model's response.

It also does not:

- Change Build, Plan, or your default agent.
- Use paid models, even as a fallback.
- Switch models mid-request or fail over after a rate limit or provider error. Selection happens before the request runs.

## Troubleshooting

**Efficient does not appear in the agent picker.**
Confirm the plugin is installed and the `agents.efficient` block is present in your config, then restart OpenCode. Do not configure both the installed package and a local `./` plugin path in the same project.

**"No verified free opencode model supports this Efficient request."**
No enabled free model currently reports the capabilities your prompt needs, such as tool calling or image input. Switch to Build or Plan for that request, or enable a free `opencode` model that supports the required capabilities.

**Efficient reports that it must use an `opencode` starting model.**
Set the agent's `model` to `opencode/auto`. Efficient can only switch models within the same provider.

**A rate limit or provider error interrupted my request.**
Efficient selects a model before a request starts and does not fail over automatically. Retry the request, or choose another agent or model.

**The completed response shows a different model label.**
Efficient updates the session's model selection, which the composer reflects. OpenCode controls the label attached to a completed response; Efficient leaves that metadata unchanged.

## Requirements and compatibility

- OpenCode with the V2 plugin API and the experimental `experimental.model.resolve` hook.
- Node.js 20 or later.
- Access to models from the `opencode` provider.

## Contributing

Contributions are welcome. Report bugs and suggest features by [opening an issue](https://github.com/dev-himel-0o0/opencode-efficient-agent/issues). Pull requests for fixes, features, and documentation improvements are appreciated.

For local development:

```sh
npm install
npm test
npm run typecheck
npm run build
```

## License

Released under the [MIT License](./LICENSE).

## Creator

Created by [Shahadat Himel](https://github.com/dev-himel-0o0).
