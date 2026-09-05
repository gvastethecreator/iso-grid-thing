export const GRID_DIMENSION_MIN = 1;
export const GRID_DIMENSION_MAX = 128;

export function clampGridDimension(value: number): number {
  if (!Number.isFinite(value)) return GRID_DIMENSION_MIN;
  return Math.min(GRID_DIMENSION_MAX, Math.max(GRID_DIMENSION_MIN, Math.round(value)));
}
