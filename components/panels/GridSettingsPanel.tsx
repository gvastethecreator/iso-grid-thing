import React, { useState } from "react";
import {
  Grid3x3,
  Square,
  MoveHorizontal,
  MoveVertical,
  Milestone,
  Orbit,
  Scaling,
} from "lucide-react";
import FloatingPanel from "./FloatingPanel";
import { CollapsibleSection, ControlSlider } from "../Controls";
import { GRID_DIMENSION_MAX, GRID_DIMENSION_MIN, clampGridDimension } from "../../lib/gridLimits";
import {
  GRID_ASPECT_RATIO_GROUPS,
  GRID_SIZE_PRESETS,
  PROJECTION_PRESETS,
  dimensionsFromRatioAndSize,
  type GridSizePresetName,
} from "../../lib/gridPresets";
import type { GridParams } from "../../types";

interface GridSettingsPanelProps {
  params: GridParams;
  onParamChange: (newParams: Partial<GridParams>) => void;
  onParamChangeEphemeral: (newParams: Partial<GridParams>) => void;
  onInteractionStart: () => void;
}

const GridSettingsPanel: React.FC<GridSettingsPanelProps> = ({
  params,
  onParamChange,
  onParamChangeEphemeral,
  onInteractionStart,
}) => {
  const [currentRatio, setCurrentRatio] = useState<string>("1:1");
  const sizeNames = Object.keys(GRID_SIZE_PRESETS) as GridSizePresetName[];
  const presetDimensions = (sizeName: GridSizePresetName) =>
    dimensionsFromRatioAndSize(currentRatio, GRID_SIZE_PRESETS[sizeName]);
  // Derived from the grid so loads, undo, and slider edits keep the highlight honest.
  const currentSize = sizeNames.find((sizeName) => {
    const { width, depth } = presetDimensions(sizeName);
    return width === params.width && depth === params.depth;
  });

  const applyDimensions = (ratio: string, sizeName: GridSizePresetName) => {
    onParamChange(dimensionsFromRatioAndSize(ratio, GRID_SIZE_PRESETS[sizeName]));
  };

  const handleRatioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRatio = e.target.value;
    setCurrentRatio(newRatio);
    applyDimensions(newRatio, currentSize ?? "M");
  };

  const handleSizeChange = (sizeName: GridSizePresetName) => {
    applyDimensions(currentRatio, sizeName);
  };

  // Helper for buttons (discrete changes use commit immediately)
  const handlePresetClick = (newParams: Partial<GridParams>) => {
    onParamChange(newParams);
  };

  const handleDimensionChange = (axis: "width" | "depth", val: number) => {
    onParamChangeEphemeral({ [axis]: clampGridDimension(val) });
  };

  const baseButtonClass =
    "tactile-surface py-1.5 px-2 rounded-sm text-[10px] font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-100 flex justify-center items-center";
  const toolButtonActive =
    "active text-indigo-400 !border-t-black/20 !border-b-white/10 !bg-zinc-950";

  const is2D = params.viewMode === "2d";

  return (
    <FloatingPanel title="Grid Layout" icon={<Grid3x3 size={15} />}>
      <CollapsibleSection
        title="Dimensions"
        icon={<Square size={12} className="text-zinc-500" />}
        defaultOpen
      >
        <div className="flex flex-col gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Scaling size={12} className="text-zinc-500 flex-shrink-0" />
            <select
              aria-label="Grid aspect ratio"
              value={currentRatio}
              onChange={handleRatioChange}
              className="bg-zinc-950/50 border border-white/5 text-zinc-300 text-[10px] uppercase font-bold py-1 px-2 rounded-sm w-full outline-none focus:ring-1 focus:ring-indigo-500/50"
            >
              {GRID_ASPECT_RATIO_GROUPS.map((category) => (
                <optgroup
                  key={category.group}
                  label={category.group}
                  className="bg-zinc-900 text-zinc-500"
                >
                  {category.options.map((opt) => (
                    <option key={opt} value={opt} className="text-zinc-300">
                      {opt}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-6 gap-1 mt-1">
            {sizeNames.map((sizeName) => (
              <button
                key={sizeName}
                type="button"
                aria-pressed={currentSize === sizeName}
                title={`${presetDimensions(sizeName).width} × ${presetDimensions(sizeName).depth} cells`}
                onClick={() => handleSizeChange(sizeName)}
                className={`${baseButtonClass} ${currentSize === sizeName ? toolButtonActive : ""}`}
              >
                {sizeName}
              </button>
            ))}
          </div>
        </div>
        <ControlSlider
          icon={<MoveHorizontal size={12} className="text-zinc-500" />}
          label="Width (X)"
          value={params.width}
          onSlideStart={onInteractionStart}
          onChange={(val) => handleDimensionChange("width", val)}
          min={GRID_DIMENSION_MIN}
          max={GRID_DIMENSION_MAX}
        />
        <ControlSlider
          icon={<MoveVertical size={12} className="text-zinc-500" />}
          label="Depth (Y)"
          value={params.depth}
          onSlideStart={onInteractionStart}
          onChange={(val) => handleDimensionChange("depth", val)}
          min={GRID_DIMENSION_MIN}
          max={GRID_DIMENSION_MAX}
        />
        <ControlSlider
          icon={<Grid3x3 size={12} className="text-zinc-500" />}
          label="Grid Gap"
          value={params.gridGap || 0}
          onSlideStart={onInteractionStart}
          onChange={(val) => onParamChangeEphemeral({ gridGap: val })}
          min={0}
          max={2}
          step={0.1}
        />
      </CollapsibleSection>

      {!is2D && (
        <CollapsibleSection
          title="Projection"
          icon={<Milestone size={12} className="text-zinc-500" />}
          defaultOpen
        >
          <div className="grid grid-cols-3 gap-2 mb-3">
            {Object.entries(PROJECTION_PRESETS).map(([name, value]) => (
              <button
                key={name}
                type="button"
                aria-pressed={params.projectionAngle === value}
                onClick={() => handlePresetClick({ projectionAngle: value })}
                className={`${baseButtonClass} ${params.projectionAngle === value ? toolButtonActive : ""}`}
              >
                {name}
              </button>
            ))}
          </div>
          <ControlSlider
            icon={<Orbit size={12} className="text-zinc-500" />}
            label="Angle"
            value={params.projectionAngle}
            onSlideStart={onInteractionStart}
            onChange={(val) => onParamChangeEphemeral({ projectionAngle: val })}
            min={10}
            max={100}
            unit="°"
          />
        </CollapsibleSection>
      )}
    </FloatingPanel>
  );
};

export default GridSettingsPanel;
