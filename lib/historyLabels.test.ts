import { describe, expect, it } from "vitest";
import { DEFAULT_GRID_PARAMS } from "./gridDefaults";
import { describeChange } from "./historyLabels";
import type { PlayableAsset } from "../types";

const item = (id: string, x = 0): PlayableAsset => ({
  id,
  type: "image",
  src: "blob:test",
  width: 1,
  depth: 1,
  x,
  y: 0,
  aspectRatio: 1,
  scale: 1,
});

describe("describeChange", () => {
  it("names asset, view, and setting edits", () => {
    const start = { ...DEFAULT_GRID_PARAMS, assets: [item("a")] };
    expect(describeChange(start, { ...start, assets: [item("a"), item("b")] })).toBe("Add 1 item");
    expect(describeChange(start, { ...start, assets: [item("a", 3)] })).toBe("Move 1 item");
    expect(describeChange(start, { ...start, viewMode: "2d" })).toBe("Switch to 2D");
    expect(describeChange(start, { ...start, width: 20 })).toBe("Grid 20 × 10");
    expect(describeChange(start, { ...start, lineColor: "#fff" })).toBe("Change line color");
  });
});
