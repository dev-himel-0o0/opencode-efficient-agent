import { Model, Plugin } from "@opencode/plugin";
import { describe, expect, it, vi } from "vitest";
import plugin from "../src/index.js";

describe("Efficient model resolution", () => {
  it("updates the session's selected model and variant to match the routed request", async () => {
    const handlers = new Map<string, (event: unknown) => Promise<void>>();
    const switchModel = vi.fn(async () => {});
    const context = {
      model: {
        list: async () => ({
          data: [
            {
              providerID: "opencode",
              id: "free-model",
              enabled: true,
              type: "chat",
              cost: [{ input: 0, output: 0, cache: { read: 0, write: 0 } }],
              capabilities: { tools: true, input: ["text"] },
              limit: { context: 128_000 },
              variants: [{ id: "max" }],
            },
          ],
        }),
      },
      session: {
        context: async () => [
          {
            type: "user",
            id: "message-1",
            text: "Do a thorough root cause analysis",
          },
        ],
        hook: async (name: string, callback: (event: never) => void | Promise<void>) => {
          handlers.set(name, callback as (event: unknown) => Promise<void>);
          return { dispose: async () => {} };
        },
        switchModel,
      },
    } as unknown as Plugin.Context;

    await plugin.setup(context);

    const resolve = handlers.get("experimental.model.resolve");
    expect(resolve).toBeDefined();
    const event = {
      agent: "efficient",
      sessionID: "session-1",
      kind: "primary",
      model: Model.Ref.parse("opencode/auto"),
    };

    await resolve?.(event);

    expect(event.model).toEqual(Model.Ref.parse("opencode/free-model#max"));
    expect(switchModel).toHaveBeenCalledWith({
      sessionID: "session-1",
      model: { providerID: "opencode", id: "free-model", variant: "max" },
    });
  });
});
