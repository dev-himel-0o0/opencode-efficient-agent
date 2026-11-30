# OpenCode Efficient Agent

Efficient is an OpenCode plugin that adds a primary agent which selects a suitable free model for each request. Choose **Efficient** when you want requests routed automatically without changing your Build, Plan, or default agents.

## Features

- **Task-aware routing:** analyzes each prompt's task type and complexity to choose a suitable model and supported reasoning variant.
- **Free-model selection:** routes only to enabled `opencode` chat models with explicitly zero input, output, cache-read, and cache-write costs.
- **Capability matching:** checks reported tool and image support before choosing a model.
- **Safer fallback:** if no eligible model supports a request, reports an error instead of choosing a paid or incompatible model.
- **Keep your workflow:** routing only applies when Efficient is selected; Build, Plan, and your default agent are unchanged.

Efficient can help make your token budget go further by routing supported requests to verified free models. It does not shorten prompts or directly reduce the number of tokens used; actual token usage depends on the prompt, conversation context, and model response.

## Install

In your terminal, run:

```sh
opencode plugin add opencode-efficient-agent
```

## Configure

Add the `efficient` agent to your global OpenCode config to make it available in every project. To limit it to one project, put the same `agents` block in that project's `opencode.jsonc`:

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

The `auto` model ID is a routing seed, not a model selection. Efficient reads the current model catalog through OpenCode's plugin API for each new request and selects an `opencode` model only when its reported costs are explicitly zero. This avoids pinning the agent to a specific free model that may later become unavailable. Model resolution is limited to the same provider.

The plugin installation command installs the plugin; the `agents.efficient` block registers the agent in OpenCode.
Avoid configuring both the installed package and a local `./` plugin path in the same project, or Efficient may load twice.

## Use

Start OpenCode and select **Efficient** as the primary agent. Open the agent picker with `/agents` or press **Ctrl+X**, then **A**. Your requests will then be routed automatically.

Efficient considers task type, complexity, tool requirements, image input, model capabilities, and supported reasoning variants. It selects only enabled `opencode` chat models whose reported input, output, cache-read, and cache-write costs are all zero. Missing or incomplete cost or capability information is not treated as free or supported.

Routing applies only while Efficient is selected. Build, Plan, and the default agent are unchanged. If no eligible model supports a request, Efficient reports an error rather than selecting a paid or incompatible model. Model selection happens before a request; automatic switching after a rate limit or provider failure is not supported.

After routing, Efficient updates the current session's model selection so the composer reflects the actual model and selected variant. OpenCode controls the model label shown with a completed response; Efficient leaves that metadata unchanged.

## Contributing

OpenCode Efficient Agent is an open-source project, and contributions are welcome. Report bugs, raise issues, or suggest features by [opening an issue](https://github.com/dev-himel-0o0/opencode-efficient-agent/issues). Pull requests for bug fixes, features, and documentation improvements are welcome.

## Compatibility

Efficient uses OpenCode's V2 plugin API and the experimental `experimental.model.resolve` hook. Use an OpenCode version that supports this API and hook.

## License

This project is distributed under the [MIT License](./LICENSE).

## Creator

Created by [Shahadat Himel](https://github.com/dev-himel-0o0).
