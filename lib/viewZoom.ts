export const ZOOM_MIN = 0.1;
export const ZOOM_MAX = 10;
export const ZOOM_STEP = 1.2;

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom));
}

export function zoomIn(zoom: number): number {
  return clampZoom(zoom * ZOOM_STEP);
}

export function zoomOut(zoom: number): number {
  return clampZoom(zoom / ZOOM_STEP);
}

export interface PointerZoomView {
  zoom: number;
  offset: { x: number; y: number };
}

export function zoomAtPointer(
  view: PointerZoomView,
  pointer: { x: number; y: number },
  direction: "in" | "out",
  factor = ZOOM_STEP,
): PointerZoomView {
  const currentZoom = view.zoom === 0 ? ZOOM_MIN : view.zoom;
  const nextZoom = clampZoom(direction === "in" ? currentZoom * factor : currentZoom / factor);
  const zoomRatio = nextZoom / currentZoom;
  return {
    zoom: nextZoom,
    offset: {
      x: pointer.x - (pointer.x - view.offset.x) * zoomRatio,
      y: pointer.y - (pointer.y - view.offset.y) * zoomRatio,
    },
  };
}
