import { describe, expect, it } from "vitest";
import { FRONT_CAMERA, cameraForView, createGridProjection, nearestAngle } from "./projection";

const baseInput = {
  width: 10,
  depth: 8,
  padding: 40,
  gridGap: 0,
  assets: [],
  containerSize: { width: 1000, height: 800 },
  camera: { rot: 0, proj: 50 },
} as const;

describe("createGridProjection", () => {
  it("round-trips 2d coordinates through projected points", () => {
    const projection = createGridProjection({ ...baseInput, camera: FRONT_CAMERA });
    const projected = projection.toIso(3, 4);
    const restored = projection.fromIsoPoint(projected.x, projected.y);

    expect(restored.x).toBeCloseTo(3);
    expect(restored.y).toBeCloseTo(4);
  });

  it("round-trips isometric coordinates with rotation and gap", () => {
    const projection = createGridProjection({
      ...baseInput,
      gridGap: 0.2,
      camera: { rot: 30, proj: 60 },
    });
    const projected = projection.toIso(3 * 1.2, 4 * 1.2);
    const restored = projection.fromIsoPoint(projected.x, projected.y);

    expect(restored.x).toBeCloseTo(3);
    expect(restored.y).toBeCloseTo(4);
  });

  it("expands bounds for assets outside the base grid", () => {
    const withoutAsset = createGridProjection(baseInput);
    const withAsset = createGridProjection({
      ...baseInput,
      assets: [
        {
          width: 4,
          depth: 2,
          x: 10,
          y: 0,
        },
      ],
    });

    expect(withAsset.scale).toBeLessThan(withoutAsset.scale);
  });

  it("projects the front camera as an axis-aligned 2d grid", () => {
    const projection = createGridProjection({ ...baseInput, camera: FRONT_CAMERA });
    const origin = projection.toIso(0, 0);
    const right = projection.toIso(1, 0);
    const down = projection.toIso(0, 1);

    expect(right.y).toBeCloseTo(origin.y);
    expect(right.x - origin.x).toBeCloseTo(down.y - origin.y);
    expect(down.x).toBeCloseTo(origin.x);
    expect(projection.getAssetMatrix().b).toBeCloseTo(0);
    expect(projection.getAssetMatrix().c).toBeCloseTo(0);
    expect(projection.getAssetMatrix().a).toBeGreaterThan(0);
    expect(projection.getAssetMatrix().d).toBeGreaterThan(0);
  });

  it("maps view modes to camera targets and turns the short way", () => {
    expect(cameraForView("2d", 90, 60)).toEqual(FRONT_CAMERA);
    expect(cameraForView("iso", 90, 60)).toEqual({ rot: 90, proj: 60 });
    expect(nearestAngle(270, 0)).toBe(360);
    expect(nearestAngle(0, -45)).toBe(-45);
    expect(nearestAngle(-45, 270)).toBe(-90);
  });

  it("fits the grid between panels floating over the top and bottom", () => {
    const insets = { top: 100, bottom: 250 };
    const projection = createGridProjection({ ...baseInput, camera: FRONT_CAMERA, insets });
    const corners = [projection.toIso(0, 0), projection.toIso(10, 8)];
    const ys = corners.map((point) => point.y + projection.translateY);

    expect(Math.min(...ys)).toBeGreaterThanOrEqual(insets.top - 0.001);
    expect(Math.max(...ys)).toBeLessThanOrEqual(800 - insets.bottom + 0.001);
  });
});
