import { Model, Plugin } from "@opencode/plugin";
import { analyzePrompt } from "./analyze-prompt.js";
import { toRoutableModel } from "./model-catalog.js";
import { isValidStartingModel, selectModel } from "./routing.js";

const AGENT_ID = "efficient";

export default Plugin.define({
  id: "opencode-efficient-agent",
  async setup(ctx) {
    const routesBySession = new Map<
      string,
      { messageID: string; model: ReturnType<typeof Model.Ref.parse> }
    >();

    await ctx.session.hook("experimental.model.resolve", async (event) => {
      if (event.agent !== AGENT_ID) return;

      if (event.model.providerID !== "opencode") {
        throw new Error(
          'Efficient must be configured with a starting model from the "opencode" provider because model resolution cannot switch providers.',
        );
      }

      const messages = await ctx.session.context({
        sessionID: event.sessionID,
      });

      let latestUser:
        | Extract<(typeof messages)[number], { type: "user" }>
        | undefined;
      for (let index = messages.length - 1; index >= 0; index -= 1) {
        const message = messages[index];
        if (message?.type === "user") {
          latestUser = message;
          break;
        }
      }

      if (!latestUser) {
        throw new Error(
          `Could not find a user prompt for Efficient session ${event.sessionID}.`,
        );
      }

      let route = routesBySession.get(event.sessionID);
      const messageID = latestUser.id;
      if (route?.messageID === messageID) {
        event.model = route.model;
        return;
      }

      const currentModels = (await ctx.model.list()).data.map(toRoutableModel);
      if (!isValidStartingModel(currentModels, event.model)) {
        throw new Error(
          "Efficient must use the opencode/auto seed or an enabled, verified zero-cost chat model from the opencode provider.",
        );
      }

      const attachmentMimes = latestUser.files?.map((file) => file.mime);
      const profile = analyzePrompt({
        text: latestUser.text,
        ...(attachmentMimes === undefined ? {} : { attachmentMimes }),
      });

      const selection = selectModel(currentModels, profile);
      if (!selection) {
        throw new Error(
          `No verified free opencode model supports this Efficient request (tools: ${profile.requiresTools}, vision: ${profile.requiresVision}).`,
        );
      }

      route = {
        messageID,
        model: Model.Ref.parse(
          `${selection.providerID}/${selection.id}${
            selection.variant === undefined ? "" : `#${selection.variant}`
          }`,
        ),
      };

      await ctx.session.switchModel({
        sessionID: event.sessionID,
        model: {
          providerID: selection.providerID,
          id: selection.id,
          ...(selection.variant === undefined
            ? {}
            : { variant: selection.variant }),
        },
      });

      routesBySession.set(event.sessionID, route);
      event.model = route.model;
    });

    await ctx.session.hook("experimental.idle", (event) => {
      routesBySession.delete(event.sessionID);
    });
  },
});
