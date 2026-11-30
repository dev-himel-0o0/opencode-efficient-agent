import { describe, expect, it } from "vitest";
import type { PromptProfile } from "../src/analyze-prompt.js";
import { toRoutableModel, type RoutableModel } from "../src/model-catalog.js";
import {
  hasVerifiedStartingModel,
  isVerifiedFreeModel,
  isValidStartingModel,
  selectModel,
  selectVariant,
} from "../src/routing.js";

const profile: PromptProfile = {
  taskType: "coding",
  complexity: "high",
  requiresTools: true,
  requiresVision: false,
};

function model(overrides: Partial<RoutableModel> = {}): RoutableModel {
  return {
    providerID: "opencode",
    id: "free-model",
    enabled: true,
    type: "chat",
    costs: [{ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }],
    supportsTools: true,
    inputModalities: ["text"],
    contextLimit: 64_000,
    variants: [],
    ...overrides,
  };
}

describe("isVerifiedFreeModel", () => {
  it("requires the opencode provider and explicit zero cost in every tier", () => {
    expect(isVerifiedFreeModel(model())).toBe(true);
    expect(isVerifiedFreeModel(model({ providerID: "openai" }))).toBe(false);
    expect(isVerifiedFreeModel(model({ id: "" }))).toBe(false);
    expect(isVerifiedFreeModel(model({ enabled: false }))).toBe(false);
    expect(isVerifiedFreeModel(model({ type: "embedding" }))).toBe(false);
    expect(isVerifiedFreeModel(model({ costs: [] }))).toBe(false);
    expect(
      isVerifiedFreeModel(
        model({
          costs: [
            { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
            { input: 0, output: 0, cacheRead: 0, cacheWrite: 0.01 },
          ],
        }),
      ),
    ).toBe(false);
    expect(
      isVerifiedFreeModel(
        model({ costs: [{ input: 0, output: 0, cacheWrite: 0 }] }),
      ),
    ).toBe(false);
    expect(
      isVerifiedFreeModel(
        model({ costs: [{ input: 0, output: 1, cacheRead: 0, cacheWrite: 0 }] }),
      ),
    ).toBe(false);
  });
});

describe("toRoutableModel", () => {
  it("preserves incomplete pricing as ineligible instead of assuming it is free", () => {
    const mapped = toRoutableModel({
      providerID: "opencode",
      id: "incomplete-price",
      enabled: true,
      cost: [{ input: 0, output: 0 }],
    });

    expect(isVerifiedFreeModel(mapped)).toBe(false);
    expect(mapped.supportsTools).toBe(false);
    expect(mapped.inputModalities).toEqual([]);
  });
});

describe("selectVariant", () => {
  it("uses only an explicitly listed matching variant", () => {
    expect(selectVariant(model({ variants: ["low", "high"] }), "high")).toBe("high");
    expect(selectVariant(model({ variants: ["reasoning-plus"] }), "high")).toBeUndefined();
  });
});

describe("hasVerifiedStartingModel", () => {
  it("accepts only a configured free model from the opencode provider", () => {
    const models = [model(), model({ id: "paid", costs: [{ input: 1 }] })];

    expect(hasVerifiedStartingModel(models, { providerID: "opencode", id: "free-model" })).toBe(
      true,
    );
    expect(hasVerifiedStartingModel(models, { providerID: "opencode", id: "paid" })).toBe(false);
    expect(hasVerifiedStartingModel(models, { providerID: "openai", id: "free-model" })).toBe(
      false,
    );
  });
});

describe("isValidStartingModel", () => {
  it("accepts the dynamic seed for the opencode provider without a fixed catalog entry", () => {
    expect(isValidStartingModel([], { providerID: "opencode", id: "auto" })).toBe(true);
    expect(isValidStartingModel([], { providerID: "other", id: "auto" })).toBe(false);
  });

  it("still requires a configured non-dynamic seed to be verified free", () => {
    const models = [model(), model({ id: "paid", costs: [{ input: 1 }] })];

    expect(isValidStartingModel(models, { providerID: "opencode", id: "free-model" })).toBe(
      true,
    );
    expect(isValidStartingModel(models, { providerID: "opencode", id: "paid" })).toBe(false);
    expect(isValidStartingModel([], { providerID: "opencode", id: "missing" })).toBe(false);
  });
});

describe("selectModel", () => {
  it("filters models without the requested tools or image input", () => {
    const selection = selectModel(
      [
        model({ id: "no-tools", supportsTools: false }),
        model({ id: "no-vision", inputModalities: ["text"] }),
        model({
          id: "supports-both",
          inputModalities: ["text", "image/png"],
          variants: ["high"],
        }),
      ],
      { ...profile, requiresVision: true },
    );

    expect(selection).toEqual({ providerID: "opencode", id: "supports-both", variant: "high" });
  });

  it("returns no candidate rather than crossing providers or choosing a paid model", () => {
    expect(
      selectModel(
        [
          model({ providerID: "other", id: "other-provider" }),
          model({
            id: "paid",
            costs: [{ input: 0, output: 0.1, cacheRead: 0, cacheWrite: 0 }],
          }),
        ],
        profile,
      ),
    ).toBeUndefined();
  });

  it("returns no candidate when vision is required but no free model reports image input", () => {
    expect(
      selectModel([model()], {
        ...profile,
        requiresTools: false,
        requiresVision: true,
      }),
    ).toBeUndefined();
  });
});
