import { describe, expect, it } from "vitest";
import { ZOOM_MAX, ZOOM_MIN, clampZoom, zoomIn, zoomOut } from "./viewZoom";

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
});
