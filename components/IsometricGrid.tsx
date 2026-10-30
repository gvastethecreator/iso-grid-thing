import React, { useRef, useEffect, forwardRef, useState, useMemo, memo, useCallback } from "react";
import { gsap } from "gsap";
import type { GridParams, ViewState } from "../types";
import {
  buildBackgroundGridPaths,
  buildFillPath,
  buildMainGridLinePaths,
  buildPreviewGuidePath,
  getStrokeStyle,
  polygonPath,
} from "../lib/gridPaths";
import {
  assetLayoutSignature,
  cellRectFromCorners,
  cellSpanWithGap,
  layoutAssetsFromSignature,
  moveAssetsBy,
  sortAssetsForPaint,
  type CellRect,
} from "../lib/assetLayout";
import { cameraForView, createGridProjection, nearestAngle } from "../lib/projection";
import { zoomAtPointer } from "../lib/viewZoom";

interface IsometricGridProps extends Omit<GridParams, "viewState"> {
  onParamsChange: (newParams: Partial<GridParams>) => void;
  onParamsChangeComplete?: (newParams: Partial<GridParams>) => void;
  selectedAssetIds: string[];
  onSelectAssets: (ids: string[]) => void;
  cellSelection: CellRect | null;
  onCellSelect: (rect: CellRect | null) => void;
  onDropFiles: (files: File[], cell: { x: number; y: number }) => void;
  onViewChange?: (view: ViewState) => void;
  viewStateRefExternal?: React.MutableRefObject<ViewState>;
  zoom?: number;
  fitInsets?: { top: number; bottom: number };
}

const ANIM_DURATION = 0.6;
const ANIM_EASE = "power3.inOut";
const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const IsometricGrid = forwardRef<SVGSVGElement, IsometricGridProps>((props, ref) => {
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const internalSvgRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (typeof ref === "function") {
      ref(internalSvgRef.current);
    } else if (ref) {
      ref.current = internalSvgRef.current;
    }
  }, [ref, containerSize.width, containerSize.height]);

  // Internal view state if external is not provided
  const internalViewStateRef = useRef<ViewState>({ offset: { x: 0, y: 0 }, zoom: 1 });
  const viewStateRef = props.viewStateRefExternal || internalViewStateRef;

  const panState = useRef({ isPanning: false, start: { x: 0, y: 0 } });

  const dragState = useRef<{
    id: string;
    ids: string[];
    startAssets: GridParams["assets"];
    startPointer: { x: number; y: number };
    movedAssets: GridParams["assets"];
    moved: boolean;
  } | null>(null);
  const marqueeState = useRef<{ start: { x: number; y: number }; rect: CellRect } | null>(null);

  const groupRef = useRef<SVGGElement>(null);
  const viewGroupRef = useRef<SVGGElement>(null);
  const previewGroupRef = useRef<SVGGElement>(null);
  const bgGridGroupRef = useRef<SVGGElement>(null);
  const mainGridLinesGroupRef = useRef<SVGGElement>(null);
  const fillGroupRef = useRef<SVGGElement>(null);
  const selectionHighlightGroupRef = useRef<SVGGElement>(null);

  // One camera serves both projections: 2D is the iso camera tweened to a straight-down view.
  const cameraTarget = cameraForView(
    props.viewMode,
    props.gridRotation || 0,
    props.projectionAngle || 50,
  );
  const [camera, setCamera] = useState(cameraTarget);
  const cameraProxy = useRef({ ...cameraTarget });

  useEffect(() => {
    const tween = gsap.to(cameraProxy.current, {
      rot: nearestAngle(cameraProxy.current.rot, cameraTarget.rot),
      proj: cameraTarget.proj,
      duration: prefersReducedMotion() ? 0 : ANIM_DURATION,
      ease: ANIM_EASE,
      onUpdate: () => setCamera({ ...cameraProxy.current }),
    });
    return () => {
      tween.kill();
    };
  }, [cameraTarget.rot, cameraTarget.proj]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setContainerSize({ width: entry.contentRect.width, height: entry.contentRect.height });
      }
    });
    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  const layoutSignature = assetLayoutSignature(props.assets || []);
  const projection = useMemo(
    () =>
      createGridProjection({
        width: props.width,
        depth: props.depth,
        padding: props.padding,
        gridGap: props.gridGap || 0,
        assets: layoutAssetsFromSignature(layoutSignature),
        containerSize,
        insets: props.fitInsets,
        camera,
      }),
    [
      props.width,
      props.depth,
      props.padding,
      props.gridGap,
      layoutSignature,
      containerSize,
      props.fitInsets,
      camera,
    ],
  );
  const sortedAssets = useMemo(() => sortAssetsForPaint(props.assets || []), [props.assets]);

  const fromScreenPoint = useCallback(
    (screenX: number, screenY: number) => {
      const svg = internalSvgRef.current;
      const groupCtm = groupRef.current?.getScreenCTM();
      if (!svg || !groupCtm) return { x: 0, y: 0 };

      const point = svg.createSVGPoint();
      point.x = screenX;
      point.y = screenY;

      const isoPoint = point.matrixTransform(groupCtm.inverse());
      return projection.fromIsoPoint(isoPoint.x, isoPoint.y);
    },
    [projection],
  );

  useEffect(() => {
    if (!viewGroupRef.current) return;
    const offset = viewStateRef.current.offset;
    const zoom = props.zoom ?? 1;
    gsap.killTweensOf(viewGroupRef.current);
    gsap.set(viewGroupRef.current, {
      attr: { transform: `translate(${offset.x}, ${offset.y}) scale(${zoom})` },
    });
  }, [props.zoom, viewStateRef]);

  useEffect(() => {
    if (!groupRef.current) return;
    gsap.killTweensOf(groupRef.current);
    gsap.set(groupRef.current, {
      attr: { transform: `translate(${projection.translateX}, ${projection.translateY})` },
    });
    gsap.to(internalSvgRef.current, {
      backgroundColor: props.backgroundColor,
      duration: ANIM_DURATION,
      ease: ANIM_EASE,
    });
  }, [projection.translateX, projection.translateY, props.backgroundColor]);

  useEffect(() => {
    if (!bgGridGroupRef.current) return;
    const { backgroundGrid, lineColor, lineThickness, lineStyle = "solid" } = props;
    const strokeStyle = getStrokeStyle(lineStyle, lineThickness);

    gsap.to(bgGridGroupRef.current, {
      opacity: (props.lineOpacity ?? 1) * (backgroundGrid.enabled ? backgroundGrid.opacity : 0),
      duration: ANIM_DURATION,
      ease: ANIM_EASE,
    });
    gsap.set(bgGridGroupRef.current, {
      attr: {
        stroke: lineColor,
        "stroke-width": lineThickness,
        "stroke-dasharray": strokeStyle.dasharray,
        "stroke-linecap": strokeStyle.linecap,
      },
    });
  }, [
    props.backgroundGrid,
    props.lineColor,
    props.lineThickness,
    props.lineStyle,
    props.lineOpacity,
  ]);

  useEffect(() => {
    if (!bgGridGroupRef.current?.children) return;
    const { width, depth, gridGap } = props;
    const extension = props.backgroundGrid.extension;
    const paths = buildBackgroundGridPaths({
      width,
      depth,
      extension,
      gridGap: gridGap || 0,
      projection,
    });

    if (bgGridGroupRef.current.children[0])
      gsap.set(bgGridGroupRef.current.children[0], { attr: { d: paths.primary } });
    if (bgGridGroupRef.current.children[1])
      gsap.set(bgGridGroupRef.current.children[1], { attr: { d: paths.secondary } });
  }, [props.backgroundGrid.extension, props.width, props.depth, props.gridGap, projection]);

  useEffect(() => {
    if (!fillGroupRef.current) return;
    const { fillColor, fillEnabled, fillOpacity } = props;

    gsap.to(fillGroupRef.current, {
      opacity: (fillEnabled ?? true) ? (fillOpacity ?? 1) : 0,
      duration: ANIM_DURATION,
      ease: ANIM_EASE,
    });
    gsap.set(fillGroupRef.current, { attr: { fill: fillColor, stroke: fillColor } });
  }, [props.fillColor, props.fillEnabled, props.fillOpacity]);

  useEffect(() => {
    if (!fillGroupRef.current?.children) return;
    const { width, depth, gridGap } = props;
    const fillPathData = buildFillPath({ width, depth, gridGap: gridGap || 0, projection });
    const fillPath = fillGroupRef.current.children[0];
    if (fillPath) gsap.set(fillPath, { attr: { d: fillPathData } });
  }, [props.width, props.depth, props.gridGap, projection]);

  useEffect(() => {
    if (!mainGridLinesGroupRef.current) return;
    const { lineColor, lineThickness, lineStyle = "solid" } = props;
    const strokeStyle = getStrokeStyle(lineStyle, lineThickness);

    gsap.to(mainGridLinesGroupRef.current, {
      opacity: props.lineOpacity ?? 1,
      duration: ANIM_DURATION,
      ease: ANIM_EASE,
    });
    gsap.set(mainGridLinesGroupRef.current, {
      attr: {
        stroke: lineColor,
        "stroke-width": lineThickness,
        "stroke-dasharray": strokeStyle.dasharray,
        "stroke-linecap": strokeStyle.linecap,
      },
    });
  }, [props.lineColor, props.lineOpacity, props.lineThickness, props.lineStyle]);

  useEffect(() => {
    if (!mainGridLinesGroupRef.current?.children) return;
    const { width, depth, gridGap } = props;
    const paths = buildMainGridLinePaths({ width, depth, gridGap: gridGap || 0, projection });

    if (mainGridLinesGroupRef.current.children[0])
      gsap.set(mainGridLinesGroupRef.current.children[0], { attr: { d: paths.primary } });
    if (mainGridLinesGroupRef.current.children[1])
      gsap.set(mainGridLinesGroupRef.current.children[1], { attr: { d: paths.secondary } });
  }, [props.width, props.depth, props.gridGap, projection]);

  const cellRectPath = useCallback(
    (rect: CellRect) => {
      const gap = props.gridGap || 0;
      return polygonPath(
        projection.getCellPoints(
          rect.x,
          rect.y,
          cellSpanWithGap(rect.width, gap),
          cellSpanWithGap(rect.depth, gap),
        ),
      );
    },
    [projection, props.gridGap],
  );

  useEffect(() => {
    const highlightEl = selectionHighlightGroupRef.current?.children[0];
    if (!highlightEl) return;
    const selected = new Set(props.selectedAssetIds);
    const pathD = (props.assets || [])
      .filter((asset) => selected.has(asset.id))
      .map((asset) => cellRectPath(asset))
      .join(" ");

    if (pathD) {
      gsap.to(highlightEl, { autoAlpha: 1, duration: ANIM_DURATION, ease: ANIM_EASE });
      gsap.set(highlightEl, { attr: { d: pathD } });
    } else {
      gsap.to(highlightEl, { autoAlpha: 0, duration: 0.1 });
    }
  }, [props.assets, props.selectedAssetIds, cellRectPath]);

  const drawCellSelection = useCallback(
    (rect: CellRect | null) => {
      const cellEl = selectionHighlightGroupRef.current?.children[1];
      if (!cellEl) return;
      gsap.set(
        cellEl,
        rect
          ? { visibility: "visible", attr: { d: cellRectPath(rect) } }
          : { visibility: "hidden" },
      );
    },
    [cellRectPath],
  );

  useEffect(() => {
    if (!marqueeState.current) drawCellSelection(props.cellSelection);
  }, [props.cellSelection, drawCellSelection]);

  useEffect(() => {
    if (dragState.current) return;
    const gap = props.gridGap || 0;
    const matrix = projection.getAssetMatrix();

    (props.assets || []).forEach((asset) => {
      const startPos = projection.toIso(asset.x * (1 + gap), asset.y * (1 + gap));

      const elWrap = internalSvgRef.current?.querySelector(`g[data-id="${asset.id}"]`);
      if (elWrap) {
        gsap.set(elWrap, { attr: { transform: `translate(${startPos.x}, ${startPos.y})` } });
      }

      const elMatrix = internalSvgRef.current?.querySelector(`g[data-matrix-id="${asset.id}"]`);
      if (elMatrix) {
        gsap.set(elMatrix, {
          attr: { transform: `matrix(${matrix.a}, ${matrix.b}, ${matrix.c}, ${matrix.d}, 0, 0)` },
        });
      }
    });
  }, [props.assets, props.gridGap, projection]);

  const handleAssetPointerDown = (id: string, e: React.PointerEvent) => {
    const selected = props.selectedAssetIds;
    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      props.onSelectAssets(
        selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
      );
      return;
    }
    const ids = selected.includes(id) ? selected : [id];
    if (!selected.includes(id)) {
      props.onSelectAssets(ids);
      props.onCellSelect(null);
    }

    // No snapshot here: the drag commits once on release, so a plain click adds no history step.
    const assets = props.assets || [];
    dragState.current = {
      id,
      ids,
      startAssets: assets,
      startPointer: fromScreenPoint(e.clientX, e.clientY),
      movedAssets: assets,
      moved: false,
    };
    document.body.style.cursor = "grabbing";
  };

  const showPreview = useCallback(
    (rect: CellRect | null) => {
      const [cellPreview, guidePreview] = Array.from(previewGroupRef.current?.children ?? []);
      if (!cellPreview || !guidePreview) return;
      if (!rect) {
        gsap.set([cellPreview, guidePreview], { visibility: "hidden" });
        return;
      }
      const zoom = viewStateRef.current.zoom;
      gsap.set(cellPreview, {
        visibility: "visible",
        attr: {
          d: cellRectPath(rect),
          fill: "none",
          stroke: "#a1a1aa",
          "stroke-dasharray": "4",
          "stroke-width": 1.5 / zoom,
        },
      });
      gsap.set(guidePreview, {
        visibility: "visible",
        attr: {
          d: buildPreviewGuidePath({
            targetX: rect.x,
            targetY: rect.y,
            targetWidth: rect.width,
            targetDepth: rect.depth,
            gridWidth: props.width,
            gridDepth: props.depth,
            gridGap: props.gridGap || 0,
            projection,
          }),
          stroke: "#ec4899",
          "stroke-dasharray": "4",
          "stroke-width": 1 / zoom,
          fill: "none",
          opacity: 0.5,
        },
      });
    },
    [cellRectPath, projection, props.width, props.depth, props.gridGap, viewStateRef],
  );

  const interactionRef = useRef({ fromScreenPoint, projection, props, showPreview });
  interactionRef.current = { fromScreenPoint, projection, props, showPreview };

  useEffect(() => {
    let pendingEvent: PointerEvent | null = null;
    let animationFrame: number | null = null;

    const applyPointerMove = (e: PointerEvent) => {
      const drag = dragState.current;
      if (!drag) return;
      const {
        fromScreenPoint: screenToGrid,
        projection: activeProjection,
        props: activeProps,
        showPreview: preview,
      } = interactionRef.current;

      // Whole-cell snap: the group moves by the rounded pointer delta, clamped to the grid.
      const pointer = screenToGrid(e.clientX, e.clientY);
      drag.movedAssets = moveAssetsBy(
        drag.startAssets,
        drag.ids,
        pointer.x - drag.startPointer.x,
        pointer.y - drag.startPointer.y,
        activeProps.width,
        activeProps.depth,
      );
      drag.moved = drag.movedAssets.some((asset, index) => asset !== drag.startAssets[index]);

      const gap = activeProps.gridGap || 0;
      const ids = new Set(drag.ids);
      for (const asset of drag.movedAssets) {
        if (!ids.has(asset.id)) continue;
        const element = internalSvgRef.current?.querySelector(`g[data-id="${asset.id}"]`);
        const startPos = activeProjection.toIso(asset.x * (1 + gap), asset.y * (1 + gap));
        if (element) {
          gsap.set(element, { attr: { transform: `translate(${startPos.x}, ${startPos.y})` } });
        }
        if (asset.id === drag.id) preview(asset);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragState.current) return;
      pendingEvent = event;
      if (animationFrame !== null) return;
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = null;
        if (pendingEvent) applyPointerMove(pendingEvent);
        pendingEvent = null;
      });
    };

    const handlePointerUp = () => {
      if (animationFrame !== null) {
        window.cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
      if (pendingEvent) applyPointerMove(pendingEvent);
      pendingEvent = null;

      const drag = dragState.current;
      if (drag) {
        const { props: activeProps, showPreview: preview } = interactionRef.current;
        if (drag.moved) {
          const commit = activeProps.onParamsChangeComplete ?? activeProps.onParamsChange;
          commit({ assets: drag.movedAssets });
        } else if (drag.ids.length > 1) {
          activeProps.onSelectAssets([drag.id]);
        }
        dragState.current = null;
        preview(null);
        document.body.style.cursor = "";
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
      document.body.style.cursor = "";
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  const handleContainerPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (marqueeState.current) {
        marqueeState.current.rect = cellRectFromCorners(
          marqueeState.current.start,
          fromScreenPoint(e.clientX, e.clientY),
          props.width,
          props.depth,
        );
        drawCellSelection(marqueeState.current.rect);
        return;
      }
      if (!panState.current.isPanning) return;
      viewStateRef.current.offset = {
        x: e.clientX - panState.current.start.x,
        y: e.clientY - panState.current.start.y,
      };
      gsap.set(viewGroupRef.current, {
        attr: {
          transform: `translate(${viewStateRef.current.offset.x}, ${viewStateRef.current.offset.y}) scale(${viewStateRef.current.zoom})`,
        },
      });
      props.onViewChange?.({ ...viewStateRef.current });
    },
    [fromScreenPoint, drawCellSelection, props, viewStateRef],
  );

  const handleContainerPointerLeave = useCallback(() => {
    if (panState.current.isPanning) {
      panState.current.isPanning = false;
      if (containerRef.current) containerRef.current.style.cursor = "";
    }
  }, []);

  const handlePanPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest(".draggable-panel, .interactive-grid-element")) return;

      // Shift-drag on the canvas selects a block of cells.
      if (e.shiftKey) {
        const start = fromScreenPoint(e.clientX, e.clientY);
        marqueeState.current = {
          start,
          rect: cellRectFromCorners(start, start, props.width, props.depth),
        };
        drawCellSelection(marqueeState.current.rect);
        e.currentTarget.setPointerCapture?.(e.pointerId);
        return;
      }

      panState.current = {
        isPanning: true,
        start: {
          x: e.clientX - viewStateRef.current.offset.x,
          y: e.clientY - viewStateRef.current.offset.y,
        },
      };
      if (containerRef.current) containerRef.current.style.cursor = "grabbing";
      props.onSelectAssets([]);
      props.onCellSelect(null);
    },
    [fromScreenPoint, drawCellSelection, props, viewStateRef],
  );

  const handlePanPointerUp = useCallback(() => {
    if (marqueeState.current) {
      props.onCellSelect(marqueeState.current.rect);
      marqueeState.current = null;
      return;
    }
    panState.current.isPanning = false;
    if (containerRef.current) containerRef.current.style.cursor = "";
  }, [props]);

  const dropCell = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      const point = fromScreenPoint(e.clientX, e.clientY);
      return { x: Math.floor(point.x), y: Math.floor(point.y) };
    },
    [fromScreenPoint],
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      if (!e.dataTransfer.types.includes("Files")) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      const cell = dropCell(e);
      const selection = props.cellSelection;
      const insideSelection =
        selection &&
        cell.x >= selection.x &&
        cell.x < selection.x + selection.width &&
        cell.y >= selection.y &&
        cell.y < selection.y + selection.depth;
      showPreview(
        insideSelection ? selection : cellRectFromCorners(cell, cell, props.width, props.depth),
      );
    },
    [dropCell, props.cellSelection, props.width, props.depth, showPreview],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      showPreview(null);
      const files = Array.from(e.dataTransfer.files);
      if (files.length) props.onDropFiles(files, dropCell(e));
    },
    [dropCell, props, showPreview],
  );

  const onViewChange = props.onViewChange;
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      e.preventDefault();
      const rect = containerRef.current!.getBoundingClientRect();
      const activeView = viewStateRef.current;
      const pointerX = e.clientX - rect.left;
      const pointerY = e.clientY - rect.top;

      const nextView = zoomAtPointer(
        activeView,
        { x: pointerX, y: pointerY },
        e.deltaY < 0 ? "in" : "out",
      );
      viewStateRef.current = nextView;

      gsap.to(viewGroupRef.current, {
        duration: 0.1,
        ease: "power2.out",
        overwrite: "auto",
        attr: {
          transform: `translate(${nextView.offset.x}, ${nextView.offset.y}) scale(${nextView.zoom})`,
        },
      });

      onViewChange?.({ ...viewStateRef.current });
    },
    [onViewChange, viewStateRef],
  );

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full cursor-grab touch-none overflow-hidden"
      onPointerDown={handlePanPointerDown}
      onPointerMove={handleContainerPointerMove}
      onPointerUp={handlePanPointerUp}
      onPointerCancel={handlePanPointerUp}
      onPointerLeave={handleContainerPointerLeave}
      onWheel={handleWheel}
      onDragOver={handleDragOver}
      onDragLeave={() => showPreview(null)}
      onDrop={handleDrop}
    >
      <svg
        ref={internalSvgRef}
        width="100%"
        height="100%"
        style={{ backgroundColor: props.backgroundColor }}
        aria-label="Interactive isometric grid canvas"
      >
        <title>Interactive isometric grid canvas</title>
        <g ref={viewGroupRef} transform="translate(0, 0) scale(1)">
          <g ref={groupRef} transform="translate(0, 0)">
            <g
              ref={bgGridGroupRef}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
            >
              <path key="bg-y-lines" />
              <path key="bg-x-lines" />
            </g>
            <g ref={fillGroupRef} strokeWidth="0.5">
              <path key="fill-cells" />
            </g>
            <g
              ref={mainGridLinesGroupRef}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              vectorEffect="non-scaling-stroke"
            >
              <path key="main-y-lines" />
              <path key="main-x-lines" />
            </g>

            <g
              id="selection-highlight-group"
              ref={selectionHighlightGroupRef}
              style={{ pointerEvents: "none" }}
            >
              <path
                style={{ visibility: "hidden" }}
                fill="none"
                stroke="#6366f1"
                strokeWidth={3 / viewStateRef.current.zoom}
                strokeDasharray={`${6 / viewStateRef.current.zoom}`}
                vectorEffect="non-scaling-stroke"
              />
              <path
                data-testid="cell-selection"
                style={{ visibility: "hidden" }}
                fill="#6366f1"
                fillOpacity={0.12}
                stroke="#818cf8"
                strokeWidth={1.5}
                strokeDasharray="5 3"
                vectorEffect="non-scaling-stroke"
              />
            </g>

            {/* Assets Group */}
            <g id="assets-group">
              {sortedAssets.map((asset) => {
                const gap = props.gridGap || 0;
                const sizeX = cellSpanWithGap(asset.width, gap);
                const sizeY = cellSpanWithGap(asset.depth, gap);
                const PIXEL_SCALE = 1000;
                const imgWUnscaled = sizeX * PIXEL_SCALE;
                const imgHUnscaled = sizeY * PIXEL_SCALE;
                const rx = (asset.borderRadius || 0) * (Math.min(imgWUnscaled, imgHUnscaled) / 100);

                const rot = asset.rotation || 0;
                const isRotVertical = rot === 90 || rot === 270;
                const imgW = (isRotVertical ? sizeY : sizeX) * PIXEL_SCALE;
                const imgH = (isRotVertical ? sizeX : sizeY) * PIXEL_SCALE;

                let innerTransform = "";
                if (rot !== 0) {
                  const dx = imgWUnscaled / 2 - imgW / 2;
                  const dy = imgHUnscaled / 2 - imgH / 2;
                  innerTransform = `translate(${dx}, ${dy}) rotate(${rot}, ${imgW / 2}, ${imgH / 2})`;
                }

                const strokeStyle = getStrokeStyle(props.lineStyle, props.lineThickness || 1);

                return (
                  <g
                    key={asset.id}
                    data-id={asset.id}
                    className="interactive-grid-element"
                    data-selected={props.selectedAssetIds.includes(asset.id) || undefined}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      handleAssetPointerDown(asset.id, e);
                    }}
                    style={{ cursor: "grab" }}
                  >
                    <defs>
                      <clipPath id={`clip-${asset.id}`}>
                        <rect
                          x="0"
                          y="0"
                          width={imgWUnscaled}
                          height={imgHUnscaled}
                          rx={rx}
                          ry={rx}
                        />
                      </clipPath>
                    </defs>

                    <g data-matrix-id={asset.id}>
                      {rx > 0 && (
                        <rect
                          x="0"
                          y="0"
                          width={imgWUnscaled}
                          height={imgHUnscaled}
                          fill={props.backgroundColor}
                          stroke="none"
                        />
                      )}

                      <g clipPath={`url(#clip-${asset.id})`}>
                        {(props.fillEnabled ?? true) && (
                          <rect
                            x="0"
                            y="0"
                            width={imgWUnscaled}
                            height={imgHUnscaled}
                            fill={props.fillColor}
                            style={{ opacity: props.fillOpacity ?? 1 }}
                            stroke="none"
                          />
                        )}
                        <rect
                          x="0"
                          y="0"
                          width={imgWUnscaled}
                          height={imgHUnscaled}
                          fill="none"
                          stroke={props.lineColor}
                          strokeWidth={props.lineThickness || 1}
                          strokeDasharray={strokeStyle.dasharray}
                          vectorEffect="non-scaling-stroke"
                          style={{ opacity: props.lineOpacity ?? 1 }}
                        />

                        <g transform={innerTransform}>
                          {asset.type === "image" ? (
                            <image
                              href={asset.src}
                              width={imgW}
                              height={imgH}
                              preserveAspectRatio={
                                asset.objectFit === "contain" ? "xMidYMid meet" : "xMidYMid slice"
                              }
                              style={{ pointerEvents: "none" }}
                            />
                          ) : (
                            <foreignObject
                              width={imgW}
                              height={imgH}
                              style={{ pointerEvents: "none" }}
                            >
                              <video
                                src={asset.src}
                                autoPlay
                                loop
                                muted
                                playsInline
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: asset.objectFit === "contain" ? "contain" : "cover",
                                  pointerEvents: "none",
                                }}
                              />
                            </foreignObject>
                          )}
                        </g>
                      </g>

                      {/* Invisible interaction layer matching cell boundaries exactly */}
                      <rect
                        x="0"
                        y="0"
                        width={imgWUnscaled}
                        height={imgHUnscaled}
                        rx={rx}
                        ry={rx}
                        fill="transparent"
                        style={{ pointerEvents: "all" }}
                      />
                    </g>
                  </g>
                );
              })}
            </g>
            <g id="preview-group" ref={previewGroupRef} style={{ pointerEvents: "none" }}>
              <path style={{ visibility: "hidden" }} />
              <path style={{ visibility: "hidden" }} />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
});

const MemoizedIsometricGrid = memo(IsometricGrid);
MemoizedIsometricGrid.displayName = "IsometricGrid";

export default MemoizedIsometricGrid;
