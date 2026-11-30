import { describe, expect, it } from "vitest";
import { analyzePrompt } from "../src/analyze-prompt.js";

describe("analyzePrompt", () => {
  it("recognizes coding work as requiring tools", () => {
    expect(analyzePrompt({ text: "Fix this TypeScript bug and add a test" })).toEqual({
      taskType: "coding",
      complexity: "medium",
      requiresTools: true,
      requiresVision: false,
    });
  });

  it("recognizes image attachments as visual input", () => {
    expect(
      analyzePrompt({ text: "Describe this", attachmentMimes: ["image/png"] }),
    ).toMatchObject({
      taskType: "visual",
      requiresVision: true,
    });
  });

  it("marks explicit deep investigations as high complexity", () => {
    expect(analyzePrompt({ text: "Do a thorough root cause analysis" }).complexity).toBe("high");
  });
});
