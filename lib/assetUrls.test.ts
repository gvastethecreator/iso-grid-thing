import { afterEach, describe, expect, it, vi } from "vitest";
import type { PlayableAsset } from "../types";
import { revokeAssetObjectUrls } from "./assetUrls";

const asset = (src: string, id = src): PlayableAsset => ({
  id,
  type: "image",
  src,
  width: 1,
  depth: 1,
  x: 0,
  y: 0,
  aspectRatio: 1,
  scale: 1,
});

describe("revokeAssetObjectUrls", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("revokes each unique blob URL once and skips non-blob sources", () => {
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});

    revokeAssetObjectUrls([
      asset("blob:duplicate"),
      asset("blob:duplicate", "copy"),
      asset("https://example.test/image.png", "remote"),
      asset("data:image/png;base64,aa", "data"),
    ]);

    expect(revoke).toHaveBeenCalledTimes(1);
    expect(revoke).toHaveBeenCalledWith("blob:duplicate");
  });
});
