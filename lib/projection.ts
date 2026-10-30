import type { GridParams, PlayableAsset } from "../types";
import { getAssetLayoutBounds } from "./assetLayout";

export interface Point {
  x: number;
  y: number;
}

export interface GridProjectionInput {
  width: number;
  depth: number;
  padding: number;
  gridGap: number;
  assets: readonly Pick<PlayableAsset, "x" | "y" | "width" | "depth">[];
  containerSize: { width: number; height: number };
  /** Space taken by panels floating over the top and bottom of the canvas. */
  insets?: { top: number; bottom: number };
  camera: { rot: number; proj: number };
}

export interface AssetProjectionMatrix {
  a: number;
  b: number;
  c: number;
  d: number;
}

export interface GridProjection {
  tileWidth: number;
  tileHeight: number;
  translateX: number;
  translateY: number;
  scale: number;
  toIso: (x: number, y: number) => Point;
  fromIsoPoint: (x: number, y: number) => Point;
  getCellPoints: (gx: number, gy: number, width?: number, depth?: number) => Point[];
  getAssetMatrix: () => AssetProjectionMatrix;
}

const BASE_TILE_WIDTH = 100;
const PIXEL_SCALE = 1000;

/** Frontal 2D is the same camera looking straight down: grid turned -45° at a 100% projection. */
export const FRONT_CAMERA = { rot: -45, proj: 100 } as const;

export function cameraForView(
  viewMode: GridParams["viewMode"],
  gridRotation: number,
  projectionAngle: number,
): { rot: number; proj: number } {
  return viewMode === "2d" ? FRONT_CAMERA : { rot: gridRotation, proj: projectionAngle };
}

/** Returns the angle equal to `to` (mod 360) that is closest to `from`, so tweens take the short way. */
export function nearestAngle(from: number, to: number): number {
  return from + ((((to - from) % 360) + 540) % 360) - 180;
}

export function createGridProjection(input: GridProjectionInput): GridProjection {
  const { width, depth, padding, containerSize, camera } = input;
  const padTop = Math.max(padding, input.insets?.top ?? 0);
  const padBottom = Math.max(padding, input.insets?.bottom ?? 0);
  const baseTileHeight = BASE_TILE_WIDTH * (camera.proj / 100);

  const toIsoUnscaled = createToIso({
    tileWidth: BASE_TILE_WIDTH,
    tileHeight: baseTileHeight,
    width,
    depth,
    gridGap: input.gridGap,
    rotation: camera.rot,
  });

  const bounds = getAssetLayoutBounds(width, depth, input.gridGap, input.assets);
  const cornersUnscaled = [
    toIsoUnscaled(bounds.minX, bounds.minY),
    toIsoUnscaled(bounds.maxX, bounds.minY),
    toIsoUnscaled(bounds.minX, bounds.maxY),
    toIsoUnscaled(bounds.maxX, bounds.maxY),
  ];

  const minXUnscaled = Math.min(...cornersUnscaled.map((point) => point.x));
  const minYUnscaled = Math.min(...cornersUnscaled.map((point) => point.y));
  const gridWidthUnscaled = Math.max(...cornersUnscaled.map((point) => point.x)) - minXUnscaled;
  const gridHeightUnscaled = Math.max(...cornersUnscaled.map((point) => point.y)) - minYUnscaled;

  let scale = 1;
  if (
    gridWidthUnscaled > 0 &&
    gridHeightUnscaled > 0 &&
    containerSize.width > 0 &&
    containerSize.height > 0
  ) {
    scale = Math.min(
      (containerSize.width - padding * 2) / gridWidthUnscaled,
      (containerSize.height - padTop - padBottom) / gridHeightUnscaled,
    );
  }

  const tileWidth = BASE_TILE_WIDTH * scale;
  const tileHeight = baseTileHeight * scale;
  const gridWidth = gridWidthUnscaled * scale;
  const gridHeight = gridHeightUnscaled * scale;
  const minX = minXUnscaled * scale;
  const minY = minYUnscaled * scale;
  const translateX = (containerSize.width - gridWidth) / 2 - minX;
  const translateY = padTop + (containerSize.height - padTop - padBottom - gridHeight) / 2 - minY;

  const toIso = createToIso({
    tileWidth,
    tileHeight,
    width,
    depth,
    gridGap: input.gridGap,
    rotation: camera.rot,
  });

  const fromIsoPoint = (x: number, y: number): Point => {
    const currentGap = input.gridGap || 0;
    const a = tileWidth / 2;
    const b = tileHeight / 2;
    if (a === 0 || b === 0) return { x: 0, y: 0 };

    const termX = x / (2 * a);
    const termY = y / (2 * b);
    const rx = termY + termX;
    const ry = termY - termX;

    const layoutWidth = width * (1 + currentGap) - currentGap;
    const layoutDepth = depth * (1 + currentGap) - currentGap;
    const cx = layoutWidth / 2;
    const cy = layoutDepth / 2;
    const rotationRadians = camera.rot * (Math.PI / 180);
    const dx = rx - cx;
    const dy = ry - cy;

    const origX = cx + dx * Math.cos(-rotationRadians) - dy * Math.sin(-rotationRadians);
    const origY = cy + dx * Math.sin(-rotationRadians) + dy * Math.cos(-rotationRadians);

    return {
      x: origX / (1 + currentGap),
      y: origY / (1 + currentGap),
    };
  };

  const getCellPoints = (gx: number, gy: number, cellWidth = 1, cellDepth = 1) => {
    const gap = input.gridGap || 0;
    const xStart = gx * (1 + gap);
    const yStart = gy * (1 + gap);
    const xEnd = xStart + cellWidth + (cellWidth - 1) * gap;
    const yEnd = yStart + cellDepth + (cellDepth - 1) * gap;

    return [toIso(xStart, yStart), toIso(xEnd, yStart), toIso(xEnd, yEnd), toIso(xStart, yEnd)];
  };

  const getAssetMatrix = (): AssetProjectionMatrix => {
    const rotationRadians = camera.rot * (Math.PI / 180);
    const dxX = Math.cos(rotationRadians);
    const dyX = Math.sin(rotationRadians);
    const dxY = -Math.sin(rotationRadians);
    const dyY = Math.cos(rotationRadians);
    const widthHalf = tileWidth / 2;
    const heightHalf = tileHeight / 2;

    return {
      a: ((dxX - dyX) * widthHalf) / PIXEL_SCALE,
      b: ((dxX + dyX) * heightHalf) / PIXEL_SCALE,
      c: ((dxY - dyY) * widthHalf) / PIXEL_SCALE,
      d: ((dxY + dyY) * heightHalf) / PIXEL_SCALE,
    };
  };

  return {
    tileWidth,
    tileHeight,
    translateX,
    translateY,
    scale,
    toIso,
    fromIsoPoint,
    getCellPoints,
    getAssetMatrix,
  };
}

function createToIso(options: {
  tileWidth: number;
  tileHeight: number;
  width: number;
  depth: number;
  gridGap: number;
  rotation: number;
}) {
  return (x: number, y: number): Point => {
    const gap = options.gridGap || 0;
    const layoutWidth = options.width * (1 + gap) - gap;
    const layoutDepth = options.depth * (1 + gap) - gap;
    const cx = layoutWidth / 2;
    const cy = layoutDepth / 2;
    const rotationRadians = options.rotation * (Math.PI / 180);
    const dx = x - cx;
    const dy = y - cy;

    const rx = cx + dx * Math.cos(rotationRadians) - dy * Math.sin(rotationRadians);
    const ry = cy + dx * Math.sin(rotationRadians) + dy * Math.cos(rotationRadians);

    return {
      x: (rx - ry) * (options.tileWidth / 2),
      y: (rx + ry) * (options.tileHeight / 2),
    };
  };
}
