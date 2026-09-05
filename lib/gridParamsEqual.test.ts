import { describe, expect, it } from "vitest";
import { DEFAULT_GRID_PARAMS } from "./gridDefaults";
import { gridParamsEqual } from "./gridParamsEqual";

describe("gridParamsEqual", () => {
  it("treats the same reference as equal without walking assets", () => {
    expect(gridParamsEqual(DEFAULT_GRID_PARAMS, DEFAULT_GRID_PARAMS)).toBe(true);
  });

  it("compares asset src by value and ignores object identity of the params wrapper", () => {
    const src = `data:image/png;base64,${"A".repeat(200)}`;
    const left = {
      ...DEFAULT_GRID_PARAMS,
      assets: [
        {
          id: "a",
          type: "image" as const,
          src,
          width: 1,
          depth: 1,
          x: 0,
          y: 0,
          aspectRatio: 1,
          scale: 1,
        },
      ],
    };
    const right = {
      ...left,
      assets: [{ ...left.assets[0] }],
    };

    expect(gridParamsEqual(left, right)).toBe(true);
    expect(gridParamsEqual(left, { ...right, width: 11 })).toBe(false);
    expect(
      gridParamsEqual(left, {
        ...right,
        assets: [{ ...right.assets[0], src: `${src}B` }],
      }),
    ).toBe(false);
  });
});
