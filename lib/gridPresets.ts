export const GRID_SIZE_PRESETS = {
  XS: 5,
  S: 10,
  M: 20,
  L: 30,
  XL: 40,
  XXL: 50,
} as const;

export type GridSizePresetName = keyof typeof GRID_SIZE_PRESETS;

export const GRID_ASPECT_RATIO_GROUPS = [
  { group: "Square", options: ["1:1"] },
  { group: "Landscape", options: ["21:9", "16:9", "4:3", "3:2"] },
  { group: "Portrait", options: ["9:16", "3:4", "2:3"] },
  { group: "Flexible", options: ["5:4", "4:5"] },
] as const;

export const PROJECTION_PRESETS: Record<string, number> = {
  Isometric: 50,
  Military: 100,
  Cavalier: 75,
};

export function dimensionsFromRatioAndSize(
  ratio: string,
  size: number,
): { width: number; depth: number } {
  const [widthPart, depthPart] = ratio.split(":");
  const widthRatio = Number(widthPart);
  const depthRatio = Number(depthPart);
  if (
    !Number.isFinite(widthRatio) ||
    !Number.isFinite(depthRatio) ||
    widthRatio <= 0 ||
    depthRatio <= 0
  ) {
    return { width: 1, depth: 1 };
  }

  const maxRatio = Math.max(widthRatio, depthRatio);
  return {
    width: Math.max(1, Math.round((widthRatio / maxRatio) * size)),
    depth: Math.max(1, Math.round((depthRatio / maxRatio) * size)),
  };
}
