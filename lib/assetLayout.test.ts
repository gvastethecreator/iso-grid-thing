import { describe, expect, it } from "vitest";
import type { PlayableAsset } from "../types";
import {
  applyAssetProperty,
  assetIdsInCellRect,
  assetLayoutSignature,
  cellRectFromCorners,
  cellSpanWithGap,
  clampAssetPosition,
  createAssetId,
  createPlayableAsset,
  fillCellRect,
  findFreeAssetSpace,
  getAssetGridSize,
  getAssetLayoutBounds,
  layoutAssetsByArea,
  layoutAssetsFromSignature,
  moveAssetsBy,
  sortAssetsForPaint,
} from "./assetLayout";

const asset = (overrides: Partial<PlayableAsset>): PlayableAsset => ({
  id: overrides.id || "asset",
  type: "image",
  src: "blob:test",
  width: 1,
  depth: 1,
  x: 0,
  y: 0,
  aspectRatio: 1,
  scale: 1,
  ...overrides,
});

describe("assetLayout", () => {
  it("derives grid footprint from aspect ratio, scale, and rotation", () => {
    expect(getAssetGridSize(16 / 9)).toEqual({ width: 2, depth: 1 });
    expect(getAssetGridSize(9 / 16)).toEqual({ width: 1, depth: 2 });
    expect(getAssetGridSize(16 / 9, 2, 90)).toEqual({ width: 2, depth: 4 });
  });

  it("finds the first free space after occupied cells", () => {
    const existing = [
      asset({ id: "a", x: 0, y: 0, width: 2, depth: 1 }),
      asset({ id: "b", x: 2, y: 0, width: 1, depth: 1 }),
    ];

    expect(findFreeAssetSpace(4, existing, 2, 1)).toEqual({ x: 0, y: 1 });
  });

  it("lays out larger assets first without overlap", () => {
    const placed = layoutAssetsByArea(4, [
      asset({ id: "small", width: 1, depth: 1 }),
      asset({ id: "large", width: 2, depth: 2 }),
      asset({ id: "wide", width: 2, depth: 1 }),
    ]);

    expect(placed.map((item) => item.id)).toEqual(["large", "wide", "small"]);
    expect(placed.map(({ x, y }) => ({ x, y }))).toEqual([
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 1 },
    ]);
  });

  it("still finds a cell when the asset is wider than the grid", () => {
    expect(findFreeAssetSpace(2, [], 4, 1)).toEqual({ x: 0, y: 0 });
    expect(findFreeAssetSpace(2, [asset({ id: "a", width: 4, depth: 1 })], 4, 1)).toEqual({
      x: 0,
      y: 1,
    });
  });

  it("clamps a dragged asset inside the grid", () => {
    expect(clampAssetPosition(-4, 20, 2, 1, 10, 8)).toEqual({ x: 0, y: 7 });
    expect(clampAssetPosition(9, 0, 3, 1, 10, 8)).toEqual({ x: 7, y: 0 });
    expect(clampAssetPosition(3, 3, 12, 1, 10, 8)).toEqual({ x: 0, y: 3 });
  });

  it("paints farther assets after nearer ones", () => {
    expect(
      sortAssetsForPaint([asset({ id: "far", x: 4, y: 4 }), asset({ id: "near", x: 0, y: 1 })]).map(
        (item) => item.id,
      ),
    ).toEqual(["near", "far"]);
  });

  it("grows a cell span by the gap between cells", () => {
    expect(cellSpanWithGap(1, 0.2)).toBe(1);
    expect(cellSpanWithGap(3, 0.2)).toBeCloseTo(3.4);
  });

  it("updates scale footprint and swaps size when rotation crosses axes", () => {
    const scaled = applyAssetProperty(
      asset({ aspectRatio: 16 / 9, width: 2, depth: 1 }),
      "scale",
      2,
    );
    expect(scaled.width).toBe(4);
    expect(scaled.depth).toBe(2);

    const rotated = applyAssetProperty(asset({ width: 2, depth: 1, rotation: 0 }), "rotation", 90);
    expect(rotated.width).toBe(1);
    expect(rotated.depth).toBe(2);
    expect(rotated.rotation).toBe(90);
  });

  it("creates a unique playable asset from media dimensions", () => {
    const created = createPlayableAsset({
      existingIds: ["asset_taken"],
      type: "image",
      src: "blob:test",
      mediaWidth: 1600,
      mediaHeight: 900,
    });

    expect(created.id).not.toBe("asset_taken");
    expect(created.width).toBe(2);
    expect(created.depth).toBe(1);
    expect(created.objectFit).toBe("cover");
    expect(createAssetId(["asset_a"])).not.toBe("asset_a");
  });

  it("expands layout bounds for assets outside the base grid", () => {
    const bounds = getAssetLayoutBounds(4, 4, 0, [
      asset({ id: "out", x: 6, y: -1, width: 2, depth: 1 }),
    ]);
    expect(bounds.maxX).toBeGreaterThan(4);
    expect(bounds.minY).toBeLessThan(0);
  });

  it("round-trips layout signatures without media src", () => {
    const assets = [asset({ id: "a", x: 2, y: 3, width: 4, depth: 1 })];
    expect(layoutAssetsFromSignature(assetLayoutSignature(assets))).toEqual([
      { x: 2, y: 3, width: 4, depth: 1 },
    ]);
    expect(layoutAssetsFromSignature("")).toEqual([]);
  });
});

describe("multi-cell editing", () => {
  it("builds a clamped rect from corners in any order and finds the assets inside", () => {
    const rect = cellRectFromCorners({ x: 6.4, y: 3.2 }, { x: 1.7, y: -2 }, 5, 5);
    expect(rect).toEqual({ x: 1, y: 0, width: 4, depth: 4 });
    const assets = [asset({ id: "in", x: 3, y: 3 }), asset({ id: "out", x: 0, y: 0 })];
    expect(assetIdsInCellRect(assets, rect)).toEqual(["in"]);
  });

  it("moves a group together and stops it at the grid edge", () => {
    const assets = [
      asset({ id: "a", x: 0, y: 0 }),
      asset({ id: "b", x: 2, y: 0 }),
      asset({ id: "c", x: 0, y: 4 }),
    ];
    const moved = moveAssetsBy(assets, ["a", "b"], 5, 1, 4, 4);
    expect(moved.map(({ x, y }) => [x, y])).toEqual([
      [1, 1],
      [3, 1],
      [0, 4],
    ]);
  });

  it("fills only the free slots of a rect with copies of the template", () => {
    const blocker = asset({ id: "blocker", x: 1, y: 0 });
    const created = fillCellRect([blocker], asset({ id: "tpl" }), {
      x: 0,
      y: 0,
      width: 2,
      depth: 2,
    });
    expect(created.map(({ x, y }) => [x, y])).toEqual([
      [0, 0],
      [0, 1],
      [1, 1],
    ]);
    expect(new Set(created.map((item) => item.id)).size).toBe(3);
    expect(created.some((item) => item.id === "blocker")).toBe(false);
  });
});
