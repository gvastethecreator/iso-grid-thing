import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";
import type { GridParams, ViewState } from "./types";
import IsometricGrid from "./components/IsometricGrid";
import Header from "./components/Header";
import { ZoomControls } from "./components/ZoomControls";
import { useHistory } from "./hooks/useHistory";

// Panels
import GridSettingsPanel from "./components/panels/GridSettingsPanel";
import StylingPanel from "./components/panels/StylingPanel";
import AssetsPanel from "./components/panels/AssetsPanel";
import AssetTimeline from "./components/panels/AssetTimeline";
import HistoryPanel from "./components/panels/HistoryPanel";
import { SegmentedControl } from "./components/Controls";
import {
  assetIdsInCellRect,
  clampAssetPosition,
  createPlayableAsset,
  fillCellRect,
  findFreeAssetSpace,
  moveAssetsBy,
  type CellRect,
} from "./lib/assetLayout";
import { revokeAssetObjectUrls } from "./lib/assetUrls";
import { applyGridParamPatch, DEFAULT_GRID_PARAMS, mergeGridParams } from "./lib/gridDefaults";
import { gridParamsEqual } from "./lib/gridParamsEqual";
import { shortcutFromKeyEvent } from "./lib/keyboardShortcuts";
import { readMediaFile } from "./lib/mediaImport";
import { renderSvgToPngDataUrl, serializeSvgElement, triggerDownload } from "./lib/svgExport";
import { zoomIn, zoomOut } from "./lib/viewZoom";
import { parseWorkspaceJson, serializePortableWorkspace } from "./lib/workspaceFile";

const OVERLAY_GAP = 12;

const App: React.FC = () => {
  // --- State Management ---
  const {
    state: rawGridParams,
    set: setGridParams,
    setEphemeral: setGridParamsEphemeral,
    saveSnapshot,
    undo,
    redo,
    travel,
    canUndo,
    canRedo,
    historyState,
  } = useHistory<GridParams>(DEFAULT_GRID_PARAMS, gridParamsEqual);

  const gridParams = useMemo(() => mergeGridParams(rawGridParams), [rawGridParams]);

  // --- Safe Update Handlers ---
  // These wrappers ensure that Partial updates from children are merged correctly
  // instead of replacing the entire state object in the history hook.

  const handleParamChange = useCallback(
    (updates: Partial<GridParams> | ((prev: GridParams) => Partial<GridParams>)) => {
      setGridParams((prev) => applyGridParamPatch(prev, updates));
    },
    [setGridParams],
  );

  const handleParamChangeEphemeral = useCallback(
    (updates: Partial<GridParams> | ((prev: GridParams) => Partial<GridParams>)) => {
      setGridParamsEphemeral((prev) => applyGridParamPatch(prev, updates));
    },
    [setGridParamsEphemeral],
  );

  // The last id is the primary selection shown in Asset Properties.
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [cellSelection, setCellSelection] = useState<CellRect | null>(null);
  const selectedIdsRef = useRef(selectedIds);
  selectedIdsRef.current = selectedIds;
  const [openSidebar, setOpenSidebar] = useState<"settings" | "assets" | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(null);

  // Track View State for Zoom UI
  const [currentZoom, setCurrentZoom] = useState(1);
  const viewStateRef = useRef<ViewState>({ offset: { x: 0, y: 0 }, zoom: 1 });

  // --- Refs ---
  const svgGridRef = useRef<SVGSVGElement>(null);
  const gridContainerRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const [fitInsets, setFitInsets] = useState({ top: 0, bottom: 0 });

  // Fit the grid between the panels that float over the canvas so none of them hides a cell.
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const overlays = Array.from(main.querySelectorAll("[data-canvas-overlay]"));
    const measure = () => {
      const box = main.getBoundingClientRect();
      const next = { top: 0, bottom: 0 };
      for (const overlay of overlays) {
        const rect = overlay.getBoundingClientRect();
        if (rect.top + rect.height / 2 < box.top + box.height / 2) {
          next.top = Math.max(next.top, Math.ceil(rect.bottom - box.top + OVERLAY_GAP));
        } else {
          next.bottom = Math.max(next.bottom, Math.ceil(box.bottom - rect.top + OVERLAY_GAP));
        }
      }
      setFitInsets((prev) => (prev.top === next.top && prev.bottom === next.bottom ? prev : next));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(main);
    overlays.forEach((overlay) => observer.observe(overlay));
    return () => observer.disconnect();
  }, []);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const latestParamsRef = useRef(gridParams);
  latestParamsRef.current = gridParams;
  const latestAssetsRef = useRef(gridParams.assets);

  useEffect(() => {
    latestAssetsRef.current = gridParams.assets;
  }, [gridParams.assets]);

  // ponytail: blob URLs live until unmount because undo can bring deleted media back;
  // revoke when history drops the last reference if memory ever matters.
  useEffect(() => {
    return () => revokeAssetObjectUrls(latestAssetsRef.current);
  }, []);

  // Drop ids that undo, redo, or a load removed.
  useEffect(() => {
    const existing = new Set(gridParams.assets.map((asset) => asset.id));
    setSelectedIds((ids) =>
      ids.every((id) => existing.has(id)) ? ids : ids.filter((id) => existing.has(id)),
    );
  }, [gridParams.assets]);

  const selectCells = useCallback((rect: CellRect | null) => {
    setCellSelection(rect);
    if (rect) setSelectedIds(assetIdsInCellRect(latestAssetsRef.current, rect));
  }, []);

  const importFiles = useCallback(
    async (files: File[], cell?: { x: number; y: number }) => {
      const results = await Promise.allSettled(files.map(readMediaFile));
      const failed = results.find((result) => result.status === "rejected");
      if (failed) {
        setNotice({
          tone: "error",
          message: failed.reason instanceof Error ? failed.reason.message : "Import failed.",
        });
      }
      const media = results.flatMap((result) =>
        result.status === "fulfilled" ? [result.value] : [],
      );
      if (media.length === 0) return;

      const fillRect =
        cell &&
        cellSelection &&
        cell.x >= cellSelection.x &&
        cell.x < cellSelection.x + cellSelection.width &&
        cell.y >= cellSelection.y &&
        cell.y < cellSelection.y + cellSelection.depth
          ? cellSelection
          : null;

      // Built from the latest committed grid so the state update stays a pure value.
      const prev = latestParamsRef.current;
      const addedIds: string[] = [];
      let assets = prev.assets;
      media.forEach((item, index) => {
        const created = createPlayableAsset({
          existingIds: assets.map((asset) => asset.id),
          type: item.type,
          src: item.src,
          mediaWidth: item.width,
          mediaHeight: item.height,
        });
        if (index === 0 && fillRect) {
          const copies = fillCellRect(assets, created, fillRect);
          assets = [...assets, ...copies];
          addedIds.push(...copies.map((asset) => asset.id));
          return;
        }
        const position =
          index === 0 && cell
            ? clampAssetPosition(
                cell.x,
                cell.y,
                created.width,
                created.depth,
                prev.width,
                prev.depth,
              )
            : findFreeAssetSpace(prev.width, assets, created.width, created.depth);
        assets = [...assets, { ...created, ...position }];
        addedIds.push(created.id);
      });
      handleParamChange({ assets });
      setSelectedIds(addedIds);
    },
    [cellSelection, handleParamChange],
  );

  const deleteSelected = useCallback(() => {
    const ids = new Set(selectedIdsRef.current);
    if (ids.size === 0) return;
    handleParamChange((prev) => ({ assets: prev.assets.filter((asset) => !ids.has(asset.id)) }));
    setSelectedIds([]);
  }, [handleParamChange]);

  const fillSelection = useCallback(() => {
    const primaryId = selectedIdsRef.current.at(-1);
    handleParamChange((prev) => {
      const template = prev.assets.find((asset) => asset.id === primaryId);
      if (!template) return {};
      const rect = cellSelection ?? { x: 0, y: 0, width: prev.width, depth: prev.depth };
      return { assets: [...prev.assets, ...fillCellRect(prev.assets, template, rect)] };
    });
  }, [cellSelection, handleParamChange]);

  const toggleViewMode = useCallback(() => {
    handleParamChange((prev) => ({ viewMode: prev.viewMode === "2d" ? "iso" : "2d" }));
  }, [handleParamChange]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const handleViewChange = useCallback((view: ViewState) => {
    setCurrentZoom(view.zoom);
  }, []);

  const handleZoomIn = useCallback(() => {
    viewStateRef.current.zoom = zoomIn(viewStateRef.current.zoom);
    handleViewChange({ ...viewStateRef.current });
  }, [handleViewChange]);

  const handleZoomOut = useCallback(() => {
    viewStateRef.current.zoom = zoomOut(viewStateRef.current.zoom);
    handleViewChange({ ...viewStateRef.current });
  }, [handleViewChange]);

  const handleZoomReset = useCallback(() => {
    viewStateRef.current = { offset: { x: 0, y: 0 }, zoom: 1 };
    handleViewChange({ ...viewStateRef.current });
  }, [handleViewChange]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = shortcutFromKeyEvent(event);
      if (!action) return;

      if (action === "close-overlay") {
        setOpenSidebar(null);
        setSelectedIds([]);
        setCellSelection(null);
        return;
      }

      if (action.startsWith("nudge-")) {
        const ids = selectedIdsRef.current;
        if (ids.length === 0) return;
        event.preventDefault();
        const step = event.shiftKey ? 5 : 1;
        const dx = action === "nudge-left" ? -step : action === "nudge-right" ? step : 0;
        const dy = action === "nudge-up" ? -step : action === "nudge-down" ? step : 0;
        handleParamChange((prev) => ({
          assets: moveAssetsBy(prev.assets, ids, dx, dy, prev.width, prev.depth),
        }));
        return;
      }

      event.preventDefault();
      if (action === "undo") undo();
      if (action === "redo") redo();
      if (action === "zoom-in") handleZoomIn();
      if (action === "zoom-out") handleZoomOut();
      if (action === "zoom-reset") handleZoomReset();
      if (action === "toggle-view") toggleViewMode();
      if (action === "select-all") setSelectedIds(latestAssetsRef.current.map((asset) => asset.id));
      if (action === "delete-asset") deleteSelected();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    undo,
    redo,
    handleZoomIn,
    handleZoomOut,
    handleZoomReset,
    handleParamChange,
    toggleViewMode,
    deleteSelected,
  ]);

  // --- Export/Import Logic ---
  const handleExport = useCallback(
    async (format: "png") => {
      if (format !== "png") return;

      try {
        const svgElement = svgGridRef.current;
        const container = gridContainerRef.current;
        if (!svgElement || !container) throw new Error("The canvas is not ready yet.");

        const svgString = serializeSvgElement(svgElement, {
          width: container.clientWidth,
          height: container.clientHeight,
          removeSelectors: ["#preview-group", "#selection-highlight-group"],
        });

        const pngUrl = await renderSvgToPngDataUrl({
          svgString,
          width: container.clientWidth,
          height: container.clientHeight,
          backgroundColor: gridParams.backgroundColor,
          scale: 2,
        });

        if (!pngUrl) throw new Error("The browser could not render the PNG.");
        triggerDownload(pngUrl, "iso-grid-thing.png");
        setNotice({ tone: "success", message: "PNG exported." });
      } catch (error) {
        setNotice({
          tone: "error",
          message: error instanceof Error ? error.message : "PNG export failed.",
        });
      }
    },
    [gridParams.backgroundColor],
  );

  const handleSaveJson = useCallback(async () => {
    try {
      const workspaceJson = await serializePortableWorkspace(gridParams);
      const blob = new Blob([workspaceJson], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      triggerDownload(url, "iso-grid-thing-state.json");
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice({ tone: "success", message: "Workspace and media saved." });
    } catch (error) {
      setNotice({
        tone: "error",
        message: error instanceof Error ? error.message : "Workspace export failed.",
      });
    }
  }, [gridParams]);

  const handleLoadJson = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        const parsed = parseWorkspaceJson(
          typeof text === "string" ? text : "",
          DEFAULT_GRID_PARAMS,
        );
        if (parsed.ok && parsed.value) {
          setGridParams(parsed.value);
          setSelectedIds([]);
          setCellSelection(null);
          setOpenSidebar(null);
          setNotice({ tone: "success", message: "Workspace loaded." });
        } else {
          setNotice({ tone: "error", message: parsed.error || "Invalid grid state file." });
        }
        if (jsonInputRef.current) jsonInputRef.current.value = "";
      };
      reader.onerror = () =>
        setNotice({ tone: "error", message: "The workspace file could not be read." });
      reader.readAsText(file);
    },
    [setGridParams],
  );

  const handleResetWorkspace = useCallback(() => {
    if (
      window.confirm(
        "Reset the workspace? This removes the current grid, assets, and settings. You can undo after reset.",
      )
    ) {
      setGridParams(DEFAULT_GRID_PARAMS);
      setSelectedIds([]);
      setCellSelection(null);
      setOpenSidebar(null);
      handleZoomReset();
      setNotice({ tone: "success", message: "Workspace reset." });
    }
  }, [setGridParams, handleZoomReset]);

  return (
    <div className="flex h-dvh w-screen bg-black text-zinc-300 font-sans overflow-hidden selection:bg-indigo-500/30 selection:text-indigo-200 relative flex-col">
      <Header
        onReset={handleResetWorkspace}
        onExportJson={handleSaveJson}
        onLoadJson={handleLoadJson}
        onExportPng={() => handleExport("png")}
        fileInputRef={jsonInputRef}
        openSidebar={openSidebar}
        onToggleSettings={() =>
          setOpenSidebar((current) => (current === "settings" ? null : "settings"))
        }
        onToggleAssets={() => setOpenSidebar((current) => (current === "assets" ? null : "assets"))}
      />

      <div className="flex flex-1 overflow-hidden relative">
        {openSidebar && (
          <button
            type="button"
            className="absolute inset-0 z-20 bg-black/60 backdrop-blur-[2px] lg:hidden"
            aria-label="Close side panel"
            onClick={() => setOpenSidebar(null)}
          />
        )}
        {/* Left Sidebar */}
        <aside
          id="settings-sidebar"
          className={`absolute inset-y-0 left-0 z-30 flex w-[min(320px,calc(100vw-3rem))] flex-shrink-0 flex-col overflow-y-auto border-r border-white/5 bg-zinc-950 px-3 pt-3 shadow-2xl transition-transform lg:static lg:z-20 lg:w-[280px] lg:translate-x-0 lg:bg-zinc-950/80 lg:shadow-none ${openSidebar === "settings" ? "translate-x-0" : "-translate-x-full"}`}
        >
          <button
            type="button"
            className="mb-2 self-end px-2 py-1 text-xs text-zinc-400 hover:text-white lg:hidden"
            onClick={() => setOpenSidebar(null)}
            aria-label="Close settings panel"
          >
            Close
          </button>
          <GridSettingsPanel
            params={gridParams}
            onParamChange={handleParamChange}
            onParamChangeEphemeral={handleParamChangeEphemeral}
            onInteractionStart={saveSnapshot}
          />
          <StylingPanel
            params={gridParams}
            onParamChange={handleParamChange}
            onParamChangeEphemeral={handleParamChangeEphemeral}
            onInteractionStart={saveSnapshot}
          />
        </aside>

        {/* Central Canvas */}
        <main ref={mainRef} className="relative z-0 min-w-0 flex-1">
          {/* Background Vignette */}
          <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.8)_100%)]"></div>

          <div className="relative w-full h-full flex items-center justify-center">
            <div
              ref={gridContainerRef}
              id="grid-aspect-container"
              className="relative w-full h-full"
            >
              <IsometricGrid
                ref={svgGridRef}
                {...gridParams}
                zoom={currentZoom}
                onParamsChange={handleParamChangeEphemeral}
                onParamsChangeComplete={handleParamChange}
                selectedAssetIds={selectedIds}
                onSelectAssets={setSelectedIds}
                cellSelection={cellSelection}
                onCellSelect={selectCells}
                onDropFiles={importFiles}
                viewStateRefExternal={viewStateRef}
                onViewChange={handleViewChange}
                fitInsets={fitInsets}
              />
            </div>
          </div>

          <div
            data-canvas-overlay
            className="absolute left-1/2 top-3 z-20 flex -translate-x-1/2 items-center gap-2 rounded-md border border-white/5 bg-zinc-950/90 p-1 shadow-xl backdrop-blur-md"
          >
            <fieldset className="w-44">
              <legend className="sr-only">Projection</legend>
              <SegmentedControl<GridParams["viewMode"]>
                options={[
                  { label: "Isometric", value: "iso" },
                  { label: "2D", value: "2d" },
                ]}
                value={gridParams.viewMode}
                onChange={(viewMode) => handleParamChange({ viewMode })}
              />
            </fieldset>
            <kbd className="pr-1 font-mono text-[10px] text-zinc-500" title="Press V to switch">
              V
            </kbd>
          </div>

          {gridParams.assets.length === 0 && (
            <div className="pointer-events-none absolute inset-x-0 top-16 z-10 flex justify-center px-4">
              <section
                aria-label="Getting started"
                className="max-w-sm rounded-md border border-white/10 bg-zinc-950/90 p-4 text-xs text-zinc-400 shadow-2xl backdrop-blur-md"
              >
                <h2 className="mb-2 text-sm font-semibold text-zinc-100">Start your grid</h2>
                <ol className="mb-3 list-decimal space-y-1 pl-4">
                  <li>Drop images or videos straight onto any cell.</li>
                  <li>Shift-drag across cells, then drop one file to fill them all.</li>
                  <li>Arrow keys nudge the selection; press V to switch 2D and isometric.</li>
                </ol>
                <button
                  type="button"
                  onClick={() => mediaInputRef.current?.click()}
                  className="pointer-events-auto rounded border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 font-semibold text-indigo-300 hover:bg-indigo-500/20"
                >
                  Add media
                </button>
              </section>
            </div>
          )}

          {/* Zoom Controls */}
          <div
            data-canvas-overlay
            className="absolute bottom-28 left-3 z-20 lg:bottom-auto lg:left-3 lg:top-3"
          >
            <ZoomControls
              zoom={currentZoom}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onReset={handleZoomReset}
              onUndo={undo}
              onRedo={redo}
              canUndo={canUndo}
              canRedo={canRedo}
              cameraRotation={gridParams.gridRotation || 0}
              onRotateCamera={(angle) => handleParamChange({ gridRotation: angle })}
              is2D={gridParams.viewMode === "2d"}
            />
          </div>

          {/* Asset Timeline Carousel */}
          <input
            type="file"
            ref={mediaInputRef}
            className="hidden"
            accept="image/*,video/*"
            multiple
            onChange={(event) => {
              void importFiles(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
            aria-label="Import images or videos"
          />
          <AssetTimeline
            assets={gridParams.assets}
            selectedIds={selectedIds}
            onSelectAssets={setSelectedIds}
            onAddMedia={() => mediaInputRef.current?.click()}
          />
        </main>

        {/* Right Sidebar */}
        <aside
          id="assets-sidebar"
          className={`absolute inset-y-0 right-0 z-30 flex w-[min(320px,calc(100vw-3rem))] flex-shrink-0 flex-col overflow-y-auto border-l border-white/5 bg-zinc-950 px-3 pt-3 shadow-2xl transition-transform lg:static lg:z-20 lg:w-[280px] lg:translate-x-0 lg:bg-zinc-950/80 lg:shadow-none ${openSidebar === "assets" ? "translate-x-0" : "translate-x-full"}`}
        >
          <button
            type="button"
            className="mb-2 self-start px-2 py-1 text-xs text-zinc-400 hover:text-white lg:hidden"
            onClick={() => setOpenSidebar(null)}
            aria-label="Close assets panel"
          >
            Close
          </button>
          <AssetsPanel
            params={gridParams}
            onParamsChange={handleParamChange}
            onParamsChangeEphemeral={handleParamChangeEphemeral}
            onInteractionStart={saveSnapshot}
            selectedIds={selectedIds}
            cellSelection={cellSelection}
            onDelete={deleteSelected}
            onFill={fillSelection}
          />
          <HistoryPanel history={historyState} onTravel={travel} />
        </aside>
      </div>
      {notice && (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`absolute bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded border px-3 py-2 text-xs font-semibold shadow-xl ${notice.tone === "error" ? "border-red-500/40 bg-red-950/95 text-red-200" : "border-emerald-500/40 bg-emerald-950/95 text-emerald-200"}`}
        >
          <span>{notice.message}</span>
          <button
            type="button"
            className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-zinc-200 hover:bg-white/10"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
