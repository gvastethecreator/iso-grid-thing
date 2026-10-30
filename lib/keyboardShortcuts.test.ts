import { describe, expect, it } from "vitest";
import { shortcutFromKeyEvent } from "./keyboardShortcuts";

const key = (partial: Partial<Parameters<typeof shortcutFromKeyEvent>[0]>) =>
  shortcutFromKeyEvent({
    key: "z",
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    ...partial,
  });

describe("shortcutFromKeyEvent", () => {
  it("maps undo and redo chords", () => {
    expect(key({ ctrlKey: true, key: "z" })).toBe("undo");
    expect(key({ metaKey: true, key: "Z" })).toBe("undo");
    expect(key({ ctrlKey: true, shiftKey: true, key: "z" })).toBe("redo");
    expect(key({ ctrlKey: true, key: "y" })).toBe("redo");
  });

  it("maps delete, zoom, and overlay shortcuts", () => {
    expect(key({ key: "Delete" })).toBe("delete-asset");
    expect(key({ key: "Backspace" })).toBe("delete-asset");
    expect(key({ key: "+" })).toBe("zoom-in");
    expect(key({ key: "=" })).toBe("zoom-in");
    expect(key({ key: "-" })).toBe("zoom-out");
    expect(key({ key: "0" })).toBe("zoom-reset");
    expect(key({ key: "Escape" })).toBe("close-overlay");
  });

  it("maps view, selection, and nudge shortcuts", () => {
    expect(key({ key: "v" })).toBe("toggle-view");
    expect(key({ ctrlKey: true, key: "v" })).toBeNull();
    expect(key({ metaKey: true, key: "a" })).toBe("select-all");
    expect(key({ key: "ArrowLeft" })).toBe("nudge-left");
    expect(key({ key: "ArrowDown", shiftKey: true })).toBe("nudge-down");
  });

  it("ignores shortcuts while typing in a field", () => {
    expect(
      key({
        ctrlKey: true,
        key: "z",
        target: { tagName: "INPUT", matches: (selector) => selector.includes("input") },
      }),
    ).toBeNull();
    expect(
      key({
        key: "Delete",
        target: { isContentEditable: true },
      }),
    ).toBeNull();
    expect(key({ key: "a" })).toBeNull();
  });
});
