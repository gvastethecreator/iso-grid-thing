import type { PlayableAsset } from "../types";

export interface ImportedMedia {
  src: string;
  type: PlayableAsset["type"];
  width: number;
  height: number;
}

/** Reads a local image or video into an object URL with its pixel size. Rejects other files. */
export function readMediaFile(file: File): Promise<ImportedMedia> {
  const type = file.type.startsWith("video/")
    ? "video"
    : file.type.startsWith("image/")
      ? "image"
      : null;
  if (!type) return Promise.reject(new Error(`${file.name} is not an image or video file.`));

  const src = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const fail = () => {
      URL.revokeObjectURL(src);
      reject(new Error(`${file.name} could not be loaded.`));
    };
    if (type === "video") {
      const video = document.createElement("video");
      video.onloadedmetadata = () =>
        resolve({ src, type, width: video.videoWidth, height: video.videoHeight });
      video.onerror = fail;
      video.src = src;
    } else {
      const image = new globalThis.Image();
      image.onload = () => resolve({ src, type, width: image.width, height: image.height });
      image.onerror = fail;
      image.src = src;
    }
  });
}
