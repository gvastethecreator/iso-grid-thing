export type ShortcutAction =
  | "undo"
  | "redo"
  | "delete-asset"
  | "zoom-in"
  | "zoom-out"
  | "zoom-reset"
  | "close-overlay"
  | "toggle-view"
  | "select-all"
  | "nudge-left"
  | "nudge-right"
  | "nudge-up"
  | "nudge-down";

export interface ShortcutTarget {
  tagName?: string;
  isContentEditable?: boolean;
  matches?: (selector: string) => boolean;
}

export interface ShortcutKeyEvent {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  target?: ShortcutTarget | EventTarget | null;
}

const EDITABLE_SELECTOR = "input, textarea, select";

export function isEditableTarget(target: ShortcutKeyEvent["target"]): boolean {
  if (!target || typeof target !== "object") return false;
  const candidate = target as ShortcutTarget;
  if (candidate.isContentEditable) return true;
  if (typeof candidate.matches === "function" && candidate.matches(EDITABLE_SELECTOR)) return true;
  const tagName = candidate.tagName?.toLowerCase();
  return tagName === "input" || tagName === "textarea" || tagName === "select";
}

export function shortcutFromKeyEvent(event: ShortcutKeyEvent): ShortcutAction | null {
  if (isEditableTarget(event.target)) return null;

  const isMeta = event.ctrlKey || event.metaKey;
  const key = event.key;

  if (isMeta && key.toLowerCase() === "z") {
    return event.shiftKey ? "redo" : "undo";
  }
  if (isMeta && key.toLowerCase() === "y") return "redo";
  if (isMeta && key.toLowerCase() === "a") return "select-all";
  if (!isMeta && key.toLowerCase() === "v") return "toggle-view";
  if (key === "ArrowLeft") return "nudge-left";
  if (key === "ArrowRight") return "nudge-right";
  if (key === "ArrowUp") return "nudge-up";
  if (key === "ArrowDown") return "nudge-down";
  if (key === "Escape") return "close-overlay";
  if (key === "Delete" || key === "Backspace") return "delete-asset";
  if (key === "+" || key === "=") return "zoom-in";
  if (key === "-" || key === "_") return "zoom-out";
  if (key === "0") return "zoom-reset";
  return null;
}
