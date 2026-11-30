import type { Complexity, PromptProfile } from "./analyze-prompt.js";
import type { ModelCost, RoutableModel } from "./model-catalog.js";

export interface ModelSelection {
  providerID: string;
  id: string;
  variant?: string;
}

export const DYNAMIC_MODEL_ID = "auto";

const VARIANT_PREFERENCES: Record<Complexity, readonly string[]> = {
  low: ["low", "fast", "quick"],
  medium: ["medium", "normal", "balanced"],
  high: ["xhigh", "max", "high", "deep"],
};

function isZeroCost(cost: ModelCost): boolean {
  return (
    cost.input === 0 &&
    cost.output === 0 &&
    cost.cacheRead === 0 &&
    cost.cacheWrite === 0
  );
}

export function isVerifiedFreeModel(model: RoutableModel): boolean {
  return (
    model.providerID === "opencode" &&
    model.id.length > 0 &&
    model.enabled &&
    (model.type === undefined || model.type === "chat") &&
    model.costs.length > 0 &&
    model.costs.every(isZeroCost)
  );
}

export function hasVerifiedStartingModel(
  models: readonly RoutableModel[],
  selection: Pick<ModelSelection, "providerID" | "id">,
): boolean {
  return models.some(
    (model) =>
      model.providerID === selection.providerID &&
      model.id === selection.id &&
      isVerifiedFreeModel(model),
  );
}

export function isValidStartingModel(
  models: readonly RoutableModel[],
  selection: Pick<ModelSelection, "providerID" | "id">,
): boolean {
  return (
    selection.providerID === "opencode" &&
    (selection.id === DYNAMIC_MODEL_ID ||
      hasVerifiedStartingModel(models, selection))
  );
}

export function selectVariant(
  model: RoutableModel,
  complexity: Complexity,
): string | undefined {
  const variants = new Map(
    model.variants.map((variant) => [variant.toLowerCase(), variant]),
  );
  return VARIANT_PREFERENCES[complexity]
    .map((preference) => variants.get(preference))
    .find((variant) => variant !== undefined);
}

function supportsVision(model: RoutableModel): boolean {
  return model.inputModalities.some(
    (modality) => modality === "image" || modality.startsWith("image/"),
  );
}

export function selectModel(
  models: readonly RoutableModel[],
  profile: PromptProfile,
): ModelSelection | undefined {
  const ranked = models
    .filter(isVerifiedFreeModel)
    .filter((model) => !profile.requiresTools || model.supportsTools)
    .filter((model) => !profile.requiresVision || supportsVision(model))
    .map((model) => {
      const variant = selectVariant(model, profile.complexity);
      const contextScore =
        profile.complexity === "high"
          ? Math.min(model.contextLimit, 1_000_000) / 100_000
          : 0;
      const score =
        (model.supportsTools ? 2 : 0) +
        (supportsVision(model) ? 1 : 0) +
        (variant === undefined ? 0 : 4) +
        contextScore;
      return { model, variant, score };
    })
    .sort(
      (left, right) =>
        right.score - left.score ||
        right.model.contextLimit - left.model.contextLimit ||
        left.model.id.localeCompare(right.model.id),
    );

  const best = ranked[0];
  if (!best) return undefined;

  return {
    providerID: best.model.providerID,
    id: best.model.id,
    ...(best.variant === undefined ? {} : { variant: best.variant }),
  };
}
