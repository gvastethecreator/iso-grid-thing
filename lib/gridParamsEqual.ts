import type { BackgroundGrid, GridParams, PlayableAsset } from "../types";

function backgroundGridEqual(left: BackgroundGrid, right: BackgroundGrid): boolean {
  return (
    left.enabled === right.enabled &&
    left.opacity === right.opacity &&
    left.extension === right.extension
  );
}

function assetEqual(left: PlayableAsset, right: PlayableAsset): boolean {
  return (
    left.id === right.id &&
    left.type === right.type &&
    left.src === right.src &&
    left.width === right.width &&
    left.depth === right.depth &&
    left.x === right.x &&
    left.y === right.y &&
    left.aspectRatio === right.aspectRatio &&
    left.scale === right.scale &&
    left.objectFit === right.objectFit &&
    left.rotation === right.rotation &&
    left.borderRadius === right.borderRadius
  );
}

export function gridParamsEqual(left: GridParams, right: GridParams): boolean {
  if (left === right) return true;
  if (
    left.viewMode !== right.viewMode ||
    left.width !== right.width ||
    left.depth !== right.depth ||
    left.gridGap !== right.gridGap ||
    left.projectionAngle !== right.projectionAngle ||
    left.gridRotation !== right.gridRotation ||
    left.lineThickness !== right.lineThickness ||
    left.lineStyle !== right.lineStyle ||
    left.padding !== right.padding ||
    left.lineColor !== right.lineColor ||
    left.lineOpacity !== right.lineOpacity ||
    left.fillColor !== right.fillColor ||
    left.fillOpacity !== right.fillOpacity ||
    left.fillEnabled !== right.fillEnabled ||
    left.backgroundColor !== right.backgroundColor
  ) {
    return false;
  }

  if (!backgroundGridEqual(left.backgroundGrid, right.backgroundGrid)) return false;
  if (left.assets === right.assets) return true;
  if (left.assets.length !== right.assets.length) return false;

  for (let index = 0; index < left.assets.length; index++) {
    if (!assetEqual(left.assets[index], right.assets[index])) return false;
  }
  return true;
}
