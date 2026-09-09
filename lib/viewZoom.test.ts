import { describe, expect, it } from "vitest";
import {
  ZOOM_MAX,
  ZOOM_MIN,
  ZOOM_STEP,
  clampZoom,
  zoomAtPointer,
  zoomIn,
  zoomOut,
} from "./viewZoom";

describe("viewZoom", () => {
  it("clamps zoom to the supported range", () => {
    expect(clampZoom(0)).toBe(ZOOM_MIN);
    expect(clampZoom(40)).toBe(ZOOM_MAX);
    expect(clampZoom(1)).toBe(1);
  });

  it("steps in and out without leaving the range", () => {
    expect(zoomIn(1)).toBeCloseTo(1.2);
    expect(zoomOut(1.2)).toBeCloseTo(1);
    expect(zoomIn(ZOOM_MAX)).toBe(ZOOM_MAX);
    expect(zoomOut(ZOOM_MIN)).toBe(ZOOM_MIN);
  });

  it("keeps the pointer anchored when zooming the view", () => {
    const next = zoomAtPointer({ zoom: 1, offset: { x: 10, y: 20 } }, { x: 100, y: 80 }, "in");

    expect(next.zoom).toBeCloseTo(ZOOM_STEP);
    expect(next.offset.x).toBeCloseTo(100 - (100 - 10) * ZOOM_STEP);
    expect(next.offset.y).toBeCloseTo(80 - (80 - 20) * ZOOM_STEP);
  });
});
