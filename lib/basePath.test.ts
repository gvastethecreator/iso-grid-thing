import { describe, expect, it } from "vitest";
import { normalizeBasePath } from "./basePath";

describe("normalizeBasePath", () => {
  it("uses a root path when BASE_PATH is missing or blank", () => {
    expect(normalizeBasePath(undefined)).toBe("/");
    expect(normalizeBasePath("")).toBe("/");
    expect(normalizeBasePath("   ")).toBe("/");
  });

  it("keeps explicit root and relative bases", () => {
    expect(normalizeBasePath("/")).toBe("/");
    expect(normalizeBasePath("./")).toBe("./");
  });

  it("wraps a project site path in leading and trailing slashes", () => {
    expect(normalizeBasePath("iso-grid-thing")).toBe("/iso-grid-thing/");
    expect(normalizeBasePath("/iso-grid-thing/")).toBe("/iso-grid-thing/");
    expect(normalizeBasePath("  /iso-grid-thing  ")).toBe("/iso-grid-thing/");
  });
});
