import type { BackgroundGrid, GridParams } from "../types";

export type PartialGridParams = Partial<Omit<GridParams, "backgroundGrid" | "assets">> & {
  assets?: GridParams["assets"];
  backgroundGrid?: Partial<BackgroundGrid>;
};

export const DEFAULT_GRID_PARAMS: GridParams = {
  viewMode: "iso",
  width: 10,
  depth: 10,
  gridGap: 0,
  projectionAngle: 50,
  gridRotation: 0,
  lineThickness: 1,
  lineStyle: "solid",
  padding: 40,
  lineColor: "#52525b",
  lineOpacity: 1,
  fillColor: "#18181b",
  fillOpacity: 1,
  fillEnabled: true,
  backgroundColor: "#000000",
  assets: [],
  backgroundGrid: { enabled: true, opacity: 0.1, extension: 5 },
};

export function mergeGridParams(raw: PartialGridParams | null | undefined): GridParams {
  const source = raw ?? {};
  return {
    ...DEFAULT_GRID_PARAMS,
    ...source,
    assets: source.assets ?? DEFAULT_GRID_PARAMS.assets,
    gridGap: source.gridGap ?? DEFAULT_GRID_PARAMS.gridGap,
    gridRotation: source.gridRotation ?? DEFAULT_GRID_PARAMS.gridRotation,
    backgroundGrid: {
      ...DEFAULT_GRID_PARAMS.backgroundGrid,
      ...source.backgroundGrid,
    },
  };
}

export type GridParamPatch = Partial<GridParams> | ((prev: GridParams) => Partial<GridParams>);

export function applyGridParamPatch(prev: GridParams, updates: GridParamPatch): GridParams {
  const patch = typeof updates === "function" ? updates(prev) : updates;
  return { ...prev, ...patch };
}
