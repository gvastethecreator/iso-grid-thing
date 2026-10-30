import React from "react";
import {
  Image,
  Video,
  LayoutGrid,
  Settings2,
  Trash2,
  Maximize,
  Minimize,
  Square,
  PaintBucket,
} from "lucide-react";
import { GridParams, PlayableAsset } from "../../types";
import SidebarPanel from "./FloatingPanel";
import { ControlSlider, SegmentedControl } from "../Controls";
import { applyAssetProperty, layoutAssetsByArea, type CellRect } from "../../lib/assetLayout";

interface AssetsPanelProps {
  params: GridParams;
  onParamsChange: (
    updates: Partial<GridParams> | ((prev: GridParams) => Partial<GridParams>),
  ) => void;
  onParamsChangeEphemeral?: (
    updates: Partial<GridParams> | ((prev: GridParams) => Partial<GridParams>),
  ) => void;
  onInteractionStart?: () => void;
  selectedIds: string[];
  cellSelection: CellRect | null;
  onDelete: () => void;
  onFill: () => void;
}

export default function AssetsPanel({
  params,
  onParamsChange,
  onParamsChangeEphemeral,
  onInteractionStart,
  selectedIds,
  cellSelection,
  onDelete,
  onFill,
}: AssetsPanelProps) {
  // Edits apply to every selected item; the primary (last selected) supplies the shown values.
  const updateAssetProperty = <K extends keyof PlayableAsset>(
    key: K,
    value: PlayableAsset[K],
    ephemeral: boolean = false,
  ) => {
    const ids = new Set(selectedIds);
    const updater = (prev: GridParams) => ({
      assets: (prev.assets || []).map((a) =>
        ids.has(a.id) ? applyAssetProperty(a, key, value) : a,
      ),
    });

    if (ephemeral && onParamsChangeEphemeral) {
      onParamsChangeEphemeral(updater);
    } else {
      onParamsChange(updater);
    }
  };

  const autoLayout = () => {
    onParamsChange((prev) => {
      return { assets: layoutAssetsByArea(prev.width, prev.assets || []) };
    });
  };

  const primaryId = selectedIds.at(-1);
  const asset = (params.assets || []).find((a) => a.id === primaryId);
  const count = selectedIds.length;

  return (
    <SidebarPanel title="Asset Properties" icon={<Settings2 size={16} />}>
      <div className="space-y-4">
        <button
          type="button"
          onClick={autoLayout}
          className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 border border-white/5 text-white rounded-sm p-1.5 text-xs transition-colors"
        >
          <LayoutGrid size={14} /> Auto-Layout All Assets
        </button>

        {!asset ? (
          <div className="text-center text-zinc-500 text-xs py-8 border border-dashed border-zinc-800 rounded-sm">
            No asset selected.
            <br />
            Click media on the canvas or timeline.
            <br />
            Shift-click or Shift-drag to select several.
          </div>
        ) : (
          <div className="bg-zinc-900 rounded border border-zinc-800 overflow-hidden">
            <div className="flex justify-between items-center p-2 bg-zinc-950 border-b border-zinc-800/50">
              <div className="flex items-center gap-2 text-zinc-300 text-xs overflow-hidden">
                {asset.type === "video" ? (
                  <Video size={12} className="text-pink-500 shrink-0" />
                ) : (
                  <Image size={12} className="text-blue-500 shrink-0" />
                )}
                <span className="truncate">{count > 1 ? `${count} items selected` : asset.id}</span>
              </div>
              <button
                type="button"
                onClick={onDelete}
                className="text-zinc-500 hover:text-red-400 transition-colors p-1"
                title={count > 1 ? "Delete selected assets" : "Delete Asset"}
                aria-label={count > 1 ? "Delete selected assets" : "Delete Asset"}
              >
                <Trash2 size={14} />
              </button>
            </div>

            <div className="relative bg-black aspect-video flex items-center justify-center p-1 border-b border-zinc-800/50">
              {asset.type === "video" ? (
                <video
                  src={asset.src}
                  className="max-w-full max-h-full object-contain pointer-events-none rounded-sm"
                />
              ) : (
                <img
                  src={asset.src}
                  alt=""
                  className="max-w-full max-h-full object-contain pointer-events-none rounded-sm"
                />
              )}
            </div>

            <div className="p-3 space-y-4">
              <button
                type="button"
                onClick={onFill}
                className="w-full flex items-center justify-center gap-2 rounded-sm border border-indigo-500/30 bg-indigo-500/10 p-1.5 text-xs text-indigo-200 hover:bg-indigo-500/20"
              >
                <PaintBucket size={14} />
                {cellSelection
                  ? `Fill ${cellSelection.width} × ${cellSelection.depth} selection`
                  : "Fill empty grid cells"}
              </button>

              <ControlSlider
                icon={<Settings2 size={12} className="text-zinc-500" />}
                label="Scale"
                value={asset.scale}
                onSlideStart={onInteractionStart}
                onChange={(val) => updateAssetProperty("scale", val, true)}
                min={0.5}
                max={10}
                step={0.1}
              />

              <ControlSlider
                icon={<Square size={12} className="text-zinc-500" />}
                label="Border Radius"
                value={asset.borderRadius || 0}
                onSlideStart={onInteractionStart}
                onChange={(val) => updateAssetProperty("borderRadius", val, true)}
                min={0}
                max={50}
                step={1}
                unit="%"
              />

              <div className="px-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 mb-1.5 select-none">
                  <LayoutGrid size={12} /> Fit Mode
                </div>
                <SegmentedControl<"cover" | "contain">
                  options={[
                    { label: "Cover Cell", value: "cover", icon: <Maximize size={10} /> },
                    { label: "Contain Object", value: "contain", icon: <Minimize size={10} /> },
                  ]}
                  value={asset.objectFit || "cover"}
                  onChange={(val) => updateAssetProperty("objectFit", val)}
                />
              </div>

              <div className="px-1 mt-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 mb-1.5 select-none">
                  Rotation
                </div>
                <div className="grid grid-cols-4 gap-1 border border-white/5 bg-black/40 rounded p-1">
                  {[0, 90, 180, 270].map((angle) => (
                    <button
                      key={angle}
                      type="button"
                      aria-pressed={(asset.rotation || 0) === angle}
                      onClick={() => updateAssetProperty("rotation", angle)}
                      className={`py-1.5 rounded text-[10px] font-bold transition-colors ${asset.rotation === angle || (!asset.rotation && angle === 0) ? "bg-indigo-500/20 text-indigo-300" : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"}`}
                    >
                      {angle}°
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </SidebarPanel>
  );
}
