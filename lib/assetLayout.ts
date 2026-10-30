import type { PlayableAsset } from "../types";

export interface GridCellSize {
  width: number;
  depth: number;
}

export interface GridCellPosition {
  x: number;
  y: number;
}

export function getAssetGridSize(aspectRatio: number, scale = 1, rotation = 0): GridCellSize {
  const effectiveAspectRatio = rotation === 90 || rotation === 270 ? 1 / aspectRatio : aspectRatio;

  const baseWidth = effectiveAspectRatio > 1 ? Math.round(effectiveAspectRatio) : 1;
  const baseDepth = effectiveAspectRatio > 1 ? 1 : Math.round(1 / effectiveAspectRatio);

  return {
    width: Math.max(1, Math.round(Math.max(1, baseWidth) * scale)),
    depth: Math.max(1, Math.round(Math.max(1, baseDepth) * scale)),
  };
}

export function findFreeAssetSpace(
  gridWidth: number,
  assets: readonly PlayableAsset[],
  width: number,
  depth: number,
): GridCellPosition {
  const occupied: boolean[][] = [];
  const cellWidth = Math.max(1, Math.ceil(width));
  const cellDepth = Math.max(1, Math.ceil(depth));

  const markOccupied = (x: number, y: number, markWidth: number, markDepth: number) => {
    for (let i = x; i < x + markWidth; i++) {
      for (let j = y; j < y + markDepth; j++) {
        occupied[j] ??= [];
        occupied[j][i] = true;
      }
    }
  };

  const isOccupied = (x: number, y: number, markWidth: number, markDepth: number) => {
    for (let i = x; i < x + markWidth; i++) {
      for (let j = y; j < y + markDepth; j++) {
        if (occupied[j]?.[i]) return true;
      }
    }
    return false;
  };

  assets.forEach((asset) => {
    markOccupied(asset.x, asset.y, Math.ceil(asset.width), Math.ceil(asset.depth));
  });

  const maxX = Math.max(0, gridWidth - cellWidth);

  for (let y = 0; ; y++) {
    for (let x = 0; x <= maxX; x++) {
      if (!isOccupied(x, y, cellWidth, cellDepth)) {
        return { x, y };
      }
    }
  }
}

export function clampAssetPosition(
  x: number,
  y: number,
  assetWidth: number,
  assetDepth: number,
  gridWidth: number,
  gridDepth: number,
): GridCellPosition {
  const cellWidth = Math.max(1, Math.ceil(assetWidth));
  const cellDepth = Math.max(1, Math.ceil(assetDepth));
  return {
    x: Math.max(0, Math.min(gridWidth - cellWidth, Math.round(x))),
    y: Math.max(0, Math.min(gridDepth - cellDepth, Math.round(y))),
  };
}

export function sortAssetsForPaint(assets: readonly PlayableAsset[]): PlayableAsset[] {
  return [...assets].sort((left, right) => left.x + left.y - (right.x + right.y));
}

export function cellSpanWithGap(cells: number, gridGap: number): number {
  return cells + (cells - 1) * gridGap;
}

export function applyAssetProperty<K extends keyof PlayableAsset>(
  asset: PlayableAsset,
  key: K,
  value: PlayableAsset[K],
): PlayableAsset {
  const updated: PlayableAsset = { ...asset, [key]: value };

  if (key === "scale") {
    const size = getAssetGridSize(updated.aspectRatio, value as number, updated.rotation || 0);
    updated.width = size.width;
    updated.depth = size.depth;
  } else if (key === "rotation") {
    const oldRot = asset.rotation || 0;
    const newRot = value as number;
    const isOldVertical = oldRot === 90 || oldRot === 270;
    const isNewVertical = newRot === 90 || newRot === 270;
    if (isOldVertical !== isNewVertical) {
      const swappedWidth = updated.width;
      updated.width = updated.depth;
      updated.depth = swappedWidth;
    }
  }

  return updated;
}

export function createAssetId(existingIds: Iterable<string>): string {
  const used = new Set(existingIds);
  for (let index = 0; index < 32; index++) {
    const id = `asset_${Math.random().toString(36).slice(2, 9)}`;
    if (!used.has(id)) return id;
  }
  let fallback = `asset_${Date.now().toString(36)}`;
  while (used.has(fallback)) {
    fallback = `${fallback}_`;
  }
  return fallback;
}

export function createPlayableAsset(options: {
  existingIds: Iterable<string>;
  type: PlayableAsset["type"];
  src: string;
  mediaWidth: number;
  mediaHeight: number;
}): PlayableAsset {
  const aspectRatio =
    options.mediaWidth > 0 && options.mediaHeight > 0
      ? options.mediaWidth / options.mediaHeight
      : 1;
  const size = getAssetGridSize(aspectRatio);
  return {
    id: createAssetId(options.existingIds),
    type: options.type,
    src: options.src,
    x: 0,
    y: 0,
    width: size.width,
    depth: size.depth,
    aspectRatio,
    scale: 1,
    objectFit: "cover",
  };
}

export interface AssetLayoutBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function assetLayoutSignature(
  assets: readonly Pick<PlayableAsset, "x" | "y" | "width" | "depth">[],
): string {
  return assets.map((asset) => `${asset.x},${asset.y},${asset.width},${asset.depth}`).join("|");
}

export function layoutAssetsFromSignature(signature: string) {
  if (!signature) return [];
  return signature.split("|").map((entry) => {
    const [x, y, width, depth] = entry.split(",").map(Number);
    return { x, y, width, depth };
  });
}

export function getAssetLayoutBounds(
  width: number,
  depth: number,
  gridGap: number,
  assets: readonly Pick<PlayableAsset, "x" | "y" | "width" | "depth">[],
): AssetLayoutBounds {
  let minCoordX = 0;
  let maxCoordX = width;
  let minCoordY = 0;
  let maxCoordY = depth;

  assets.forEach((asset) => {
    minCoordX = Math.min(minCoordX, asset.x);
    maxCoordX = Math.max(maxCoordX, asset.x + Math.max(1, asset.width));
    minCoordY = Math.min(minCoordY, asset.y);
    maxCoordY = Math.max(maxCoordY, asset.y + Math.max(1, asset.depth));
  });

  return {
    maxX: maxCoordX > 0 ? (maxCoordX - 1) * (1 + gridGap) + 1 : 0,
    maxY: maxCoordY > 0 ? (maxCoordY - 1) * (1 + gridGap) + 1 : 0,
    minX: minCoordX < 0 ? minCoordX * (1 + gridGap) : 0,
    minY: minCoordY < 0 ? minCoordY * (1 + gridGap) : 0,
  };
}

export function layoutAssetsByArea(gridWidth: number, assets: readonly PlayableAsset[]) {
  const placedAssets: PlayableAsset[] = [];

  return [...assets]
    .sort(
      (a, b) => Math.ceil(b.width) * Math.ceil(b.depth) - Math.ceil(a.width) * Math.ceil(a.depth),
    )
    .map((asset) => {
      const width = Math.ceil(asset.width);
      const depth = Math.ceil(asset.depth);
      const position = findFreeAssetSpace(gridWidth, placedAssets, width, depth);
      const placedAsset = { ...asset, ...position };
      placedAssets.push(placedAsset);
      return placedAsset;
    });
}

export interface CellRect {
  x: number;
  y: number;
  width: number;
  depth: number;
}

/** Normalizes two corner cells into a rect clamped to the grid. */
export function cellRectFromCorners(
  from: GridCellPosition,
  to: GridCellPosition,
  gridWidth: number,
  gridDepth: number,
): CellRect {
  const clampX = (value: number) => Math.max(0, Math.min(gridWidth - 1, Math.floor(value)));
  const clampY = (value: number) => Math.max(0, Math.min(gridDepth - 1, Math.floor(value)));
  const x0 = clampX(Math.min(from.x, to.x));
  const y0 = clampY(Math.min(from.y, to.y));
  const x1 = clampX(Math.max(from.x, to.x));
  const y1 = clampY(Math.max(from.y, to.y));
  return { x: x0, y: y0, width: x1 - x0 + 1, depth: y1 - y0 + 1 };
}

export function assetIdsInCellRect(assets: readonly PlayableAsset[], rect: CellRect): string[] {
  return assets
    .filter(
      (asset) =>
        asset.x < rect.x + rect.width &&
        asset.x + Math.ceil(asset.width) > rect.x &&
        asset.y < rect.y + rect.depth &&
        asset.y + Math.ceil(asset.depth) > rect.y,
    )
    .map((asset) => asset.id);
}

/** Moves the chosen assets together, shrinking the step so none leaves the grid. */
export function moveAssetsBy(
  assets: readonly PlayableAsset[],
  ids: readonly string[],
  dx: number,
  dy: number,
  gridWidth: number,
  gridDepth: number,
): PlayableAsset[] {
  const chosen = new Set(ids);
  let stepX = Math.round(dx);
  let stepY = Math.round(dy);
  for (const asset of assets) {
    if (!chosen.has(asset.id)) continue;
    // An asset already past an edge may move back in, never further out.
    const roomRight = Math.max(0, gridWidth - Math.ceil(asset.width) - asset.x);
    const roomDown = Math.max(0, gridDepth - Math.ceil(asset.depth) - asset.y);
    stepX = Math.max(Math.min(stepX, roomRight), Math.min(0, -asset.x));
    stepY = Math.max(Math.min(stepY, roomDown), Math.min(0, -asset.y));
  }
  if (stepX === 0 && stepY === 0) return [...assets];
  return assets.map((asset) =>
    chosen.has(asset.id) ? { ...asset, x: asset.x + stepX, y: asset.y + stepY } : asset,
  );
}

/** Tiles copies of `template` into every free slot of `rect`. */
export function fillCellRect(
  assets: readonly PlayableAsset[],
  template: PlayableAsset,
  rect: CellRect,
): PlayableAsset[] {
  const width = Math.max(1, Math.ceil(template.width));
  const depth = Math.max(1, Math.ceil(template.depth));
  const occupied = new Set<string>();
  const mark = (x: number, y: number, markWidth: number, markDepth: number) => {
    for (let i = x; i < x + markWidth; i++) {
      for (let j = y; j < y + markDepth; j++) occupied.add(`${i},${j}`);
    }
  };
  const isFree = (x: number, y: number) => {
    for (let i = x; i < x + width; i++) {
      for (let j = y; j < y + depth; j++) if (occupied.has(`${i},${j}`)) return false;
    }
    return true;
  };
  assets.forEach((asset) => mark(asset.x, asset.y, Math.ceil(asset.width), Math.ceil(asset.depth)));

  const ids = assets.map((asset) => asset.id);
  const created: PlayableAsset[] = [];
  for (let y = rect.y; y + depth <= rect.y + rect.depth; y++) {
    for (let x = rect.x; x + width <= rect.x + rect.width; x++) {
      if (!isFree(x, y)) continue;
      const id = createAssetId(ids);
      ids.push(id);
      created.push({ ...template, id, x, y });
      mark(x, y, width, depth);
    }
  }
  return created;
}
