import type { GridParams, PlayableAsset } from "../types";

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function describeAssets(prev: readonly PlayableAsset[], next: readonly PlayableAsset[]): string[] {
  const prevById = new Map(prev.map((asset) => [asset.id, asset]));
  const nextIds = new Set(next.map((asset) => asset.id));
  const added = next.filter((asset) => !prevById.has(asset.id)).length;
  const removed = prev.filter((asset) => !nextIds.has(asset.id)).length;
  let moved = 0;
  let edited = 0;
  for (const asset of next) {
    const before = prevById.get(asset.id);
    if (!before) continue;
    if (before.x !== asset.x || before.y !== asset.y) moved++;
    else if (JSON.stringify(before) !== JSON.stringify(asset)) edited++;
  }

  const parts: string[] = [];
  if (added) parts.push(`Add ${plural(added, "item")}`);
  if (removed) parts.push(`Delete ${plural(removed, "item")}`);
  if (moved) parts.push(`Move ${plural(moved, "item")}`);
  if (edited) parts.push(`Edit ${plural(edited, "item")}`);
  return parts;
}

/** Names the edit that turned `prev` into `next`, for the visible undo history. */
export function describeChange(prev: GridParams, next: GridParams): string {
  const parts: string[] = [];
  if (prev.assets !== next.assets) parts.push(...describeAssets(prev.assets, next.assets));
  if (prev.viewMode !== next.viewMode) {
    parts.push(next.viewMode === "2d" ? "Switch to 2D" : "Switch to isometric");
  }
  if (prev.width !== next.width || prev.depth !== next.depth) {
    parts.push(`Grid ${next.width} × ${next.depth}`);
  }

  const handled = new Set(["assets", "viewMode", "width", "depth"]);
  for (const key of Object.keys(next) as (keyof GridParams)[]) {
    if (handled.has(key) || prev[key] === next[key]) continue;
    if (JSON.stringify(prev[key]) === JSON.stringify(next[key])) continue;
    parts.push(`Change ${key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}`);
  }

  if (parts.length === 0) return "No visible change";
  return parts.length > 2
    ? `${parts.slice(0, 2).join(", ")} +${parts.length - 2}`
    : parts.join(", ");
}
