import React from "react";
import { Plus, Video } from "lucide-react";
import type { PlayableAsset } from "../../types";

interface AssetTimelineProps {
  assets: PlayableAsset[];
  selectedIds: string[];
  onSelectAssets: (ids: string[]) => void;
  onAddMedia: () => void;
}

export default function AssetTimeline({
  assets,
  selectedIds,
  onSelectAssets,
  onAddMedia,
}: AssetTimelineProps) {
  const handleSelect = (id: string, event: React.MouseEvent) => {
    if (!(event.shiftKey || event.ctrlKey || event.metaKey)) {
      onSelectAssets([id]);
      return;
    }
    onSelectAssets(
      selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id],
    );
  };

  return (
    <div
      data-canvas-overlay
      className="absolute bottom-3 left-1/2 z-20 flex w-auto max-w-[calc(100%-1rem)] -translate-x-1/2 gap-3 overflow-x-auto rounded-xl border border-white/5 bg-zinc-950/90 p-2 shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-md lg:bottom-10 lg:max-w-2xl"
    >
      <button
        type="button"
        onClick={onAddMedia}
        aria-label="Add media"
        className="flex-shrink-0 w-[72px] h-[72px] bg-zinc-900/50 hover:bg-zinc-800 rounded-lg border border-dashed border-zinc-600 flex items-center justify-center text-zinc-400 hover:text-white transition-all cursor-pointer shadow-inner"
        title="Add Media"
      >
        <Plus size={28} />
      </button>

      <div className="w-px bg-white/5 mx-1 my-2"></div>

      {assets.map((asset) => {
        const selected = selectedIds.includes(asset.id);
        return (
          <button
            key={asset.id}
            type="button"
            onClick={(event) => handleSelect(asset.id, event)}
            aria-label={`Select ${asset.type} asset ${asset.id}`}
            aria-pressed={selected}
            title="Shift or Ctrl click to add to the selection"
            className={`flex-shrink-0 w-[72px] h-[72px] bg-black rounded-lg overflow-hidden border-2 transition-all relative group cursor-pointer ${selected ? "border-indigo-500 ring-4 ring-indigo-500/20 scale-105" : "border-zinc-800 hover:border-zinc-500"}`}
          >
            {asset.type === "image" ? (
              <img
                src={asset.src}
                alt=""
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
            ) : (
              <>
                <video
                  src={asset.src}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <Video size={18} className="text-pink-400 drop-shadow-md" />
                </div>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
