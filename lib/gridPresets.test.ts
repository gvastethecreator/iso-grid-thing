import { describe, expect, it } from "vitest";
import { GRID_SIZE_PRESETS, dimensionsFromRatioAndSize } from "./gridPresets";

describe("dimensionsFromRatioAndSize", () => {
  it("scales a square preset to the named size", () => {
    expect(dimensionsFromRatioAndSize("1:1", GRID_SIZE_PRESETS.M)).toEqual({
      width: 20,
      depth: 20,
    });
  });

  it("keeps the longer side at the named size for landscape and portrait", () => {
    expect(dimensionsFromRatioAndSize("16:9", GRID_SIZE_PRESETS.S)).toEqual({
      width: 10,
      depth: 6,
    });
    expect(dimensionsFromRatioAndSize("9:16", GRID_SIZE_PRESETS.S)).toEqual({
      width: 6,
      depth: 10,
    });
  });

  it("rejects non-positive ratios", () => {
    expect(dimensionsFromRatioAndSize("0:1", 10)).toEqual({ width: 1, depth: 1 });
    expect(dimensionsFromRatioAndSize("bad", 10)).toEqual({ width: 1, depth: 1 });
  });
});
