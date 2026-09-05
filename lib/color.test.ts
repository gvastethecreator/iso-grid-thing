import { describe, expect, it } from "vitest";
import { hexToRgb, normalizeHex, rgbToHex } from "./color";

describe("color helpers", () => {
  it("normalizes 3-digit and 6-digit hex values", () => {
    expect(normalizeHex("#abc")).toBe("#aabbcc");
    expect(normalizeHex("ABC")).toBe("#aabbcc");
    expect(normalizeHex("#eF4444")).toBe("#ef4444");
    expect(normalizeHex("not-a-color")).toBeNull();
    expect(normalizeHex("#12")).toBeNull();
  });

  it("round-trips RGB channels through hex", () => {
    expect(hexToRgb("#ef4444")).toEqual({ r: 239, g: 68, b: 68 });
    expect(rgbToHex(239, 68, 68)).toBe("#ef4444");
    expect(rgbToHex(-4, 300, 16.4)).toBe("#00ff10");
  });
});
