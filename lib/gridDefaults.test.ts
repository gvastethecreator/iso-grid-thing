import { describe, expect, it } from "vitest";
import { DEFAULT_GRID_PARAMS, mergeGridParams } from "./gridDefaults";

describe("mergeGridParams", () => {
  it("returns the complete default workspace", () => {
    expect(mergeGridParams(undefined)).toEqual(DEFAULT_GRID_PARAMS);
    expect(mergeGridParams({})).toEqual(DEFAULT_GRID_PARAMS);
  });

  it("fills missing nested fields from a partial update", () => {
    const merged = mergeGridParams({
      width: 12,
      depth: 6,
      gridGap: 0,
      backgroundGrid: { enabled: false },
    });

    expect(merged.width).toBe(12);
    expect(merged.depth).toBe(6);
    expect(merged.gridGap).toBe(0);
    expect(merged.assets).toEqual([]);
    expect(merged.backgroundGrid).toEqual({
      enabled: false,
      opacity: DEFAULT_GRID_PARAMS.backgroundGrid.opacity,
      extension: DEFAULT_GRID_PARAMS.backgroundGrid.extension,
    });
    expect(merged.lineColor).toBe(DEFAULT_GRID_PARAMS.lineColor);
  });
});
