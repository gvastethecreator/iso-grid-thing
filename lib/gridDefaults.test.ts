import { describe, expect, it } from "vitest";
import { DEFAULT_GRID_PARAMS, applyGridParamPatch, mergeGridParams } from "./gridDefaults";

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

describe("applyGridParamPatch", () => {
  it("merges a partial object into the current workspace", () => {
    const next = applyGridParamPatch(DEFAULT_GRID_PARAMS, { width: 12, lineColor: "#ef4444" });

    expect(next.width).toBe(12);
    expect(next.depth).toBe(DEFAULT_GRID_PARAMS.depth);
    expect(next.lineColor).toBe("#ef4444");
    expect(next.assets).toBe(DEFAULT_GRID_PARAMS.assets);
  });

  it("merges a function patch against the previous workspace", () => {
    const withAsset = applyGridParamPatch(DEFAULT_GRID_PARAMS, (prev) => ({
      assets: [
        ...prev.assets,
        {
          id: "a",
          type: "image",
          src: "blob:test",
          width: 1,
          depth: 1,
          x: 0,
          y: 0,
          aspectRatio: 1,
          scale: 1,
        },
      ],
    }));

    expect(withAsset.assets).toHaveLength(1);
    expect(withAsset.width).toBe(DEFAULT_GRID_PARAMS.width);
  });
});
