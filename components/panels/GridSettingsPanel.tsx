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
import { CollapsibleSection, ControlSlider, SegmentedControl } from "../Controls";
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
  const [currentSize, setCurrentSize] = useState<GridSizePresetName>("M");

  const applyDimensions = (ratio: string, sizeName: GridSizePresetName) => {
    onParamChange(dimensionsFromRatioAndSize(ratio, GRID_SIZE_PRESETS[sizeName]));
  };

  const handleRatioChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRatio = e.target.value;
    setCurrentRatio(newRatio);
    applyDimensions(newRatio, currentSize);
  };

  const handleSizeChange = (sizeName: GridSizePresetName) => {
    setCurrentSize(sizeName);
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
      <div className="mb-4">
        <SegmentedControl<"iso" | "2d">
          options={[
            { label: "Isometric 3D", value: "iso" },
            { label: "Frontal 2D", value: "2d" },
          ]}
          value={params.viewMode || "iso"}
          onChange={(val) => onParamChange({ viewMode: val })}
        />
      </div>

      <CollapsibleSection
        title="Dimensions"
        icon={<Square size={12} className="text-zinc-500" />}
        defaultOpen
      >
        <div className="flex flex-col gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Scaling size={12} className="text-zinc-500 flex-shrink-0" />
            <select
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
            {(Object.keys(GRID_SIZE_PRESETS) as GridSizePresetName[]).map((sizeName) => (
              <button
                key={sizeName}
                type="button"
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
