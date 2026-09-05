import { describe, expect, it } from "vitest";
import { GRID_DIMENSION_MAX, GRID_DIMENSION_MIN, clampGridDimension } from "./gridLimits";

describe("clampGridDimension", () => {
  it("clamps to the supported 1-128 range", () => {
    expect(clampGridDimension(0)).toBe(GRID_DIMENSION_MIN);
    expect(clampGridDimension(1)).toBe(1);
    expect(clampGridDimension(128)).toBe(GRID_DIMENSION_MAX);
    expect(clampGridDimension(200)).toBe(GRID_DIMENSION_MAX);
    expect(clampGridDimension(12.6)).toBe(13);
  });

  it("falls back to the minimum for non-finite values", () => {
    expect(clampGridDimension(Number.NaN)).toBe(GRID_DIMENSION_MIN);
    expect(clampGridDimension(Number.POSITIVE_INFINITY)).toBe(GRID_DIMENSION_MIN);
  });
});
