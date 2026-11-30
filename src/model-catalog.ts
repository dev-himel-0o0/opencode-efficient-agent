export interface ModelCost {
  input?: number;
  output?: number;
  cacheRead?: number;
  cacheWrite?: number;
}

export interface RoutableModel {
  providerID: string;
  id: string;
  enabled: boolean;
  type?: string;
  costs: readonly ModelCost[];
  supportsTools: boolean;
  inputModalities: readonly string[];
  contextLimit: number;
  variants: readonly string[];
}

export interface OpenCodeModelInfo {
  providerID?: string;
  id?: string;
  enabled?: boolean;
  type?: string;
  cost?: readonly {
    input?: number;
    output?: number;
    cache?: {
      read?: number;
      write?: number;
    };
  }[];
  capabilities?: {
    tools?: boolean;
    input?: readonly string[];
  };
  limit?: {
    context?: number;
  };
  variants?: readonly {
    id: string;
  }[];
}

export function toRoutableModel(model: OpenCodeModelInfo): RoutableModel {
  const costs =
    model.cost?.map((cost) => ({
      ...(cost.input === undefined ? {} : { input: cost.input }),
      ...(cost.output === undefined ? {} : { output: cost.output }),
      ...(cost.cache?.read === undefined ? {} : { cacheRead: cost.cache.read }),
      ...(cost.cache?.write === undefined
        ? {}
        : { cacheWrite: cost.cache.write }),
    })) ?? [];

  return {
    providerID: model.providerID ?? "",
    id: model.id ?? "",
    enabled: model.enabled === true,
    ...(model.type === undefined ? {} : { type: model.type }),
    costs,
    supportsTools: model.capabilities?.tools === true,
    inputModalities: model.capabilities?.input ?? [],
    contextLimit: model.limit?.context ?? 0,
    variants: model.variants?.map((variant) => variant.id) ?? [],
  };
}
