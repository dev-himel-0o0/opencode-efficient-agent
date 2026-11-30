import { type Plugin, tool } from "@opencode-ai/plugin";

export const CustomPlugin: Plugin = async (ctx) => {
  return {
    tool: {
      example_tool: tool({
        description: "Describe what this tool does for the model",
        args: {
          input: tool.schema.string().describe("Input parameter description"),
        },
        async execute({ input }) {
          return `Processed: ${input}`;
        },
      }),
    },
  };
};
