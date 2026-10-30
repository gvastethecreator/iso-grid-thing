import { describe, expect, it } from "vitest";
import { DEFAULT_GRID_PARAMS } from "./gridDefaults";
import { gridParamsEqual } from "./gridParamsEqual";
import {
  HISTORY_LIMIT,
  createHistoryState,
  reduceHistory,
  type HistoryAction,
  type HistoryState,
} from "./history";

function walk<T>(state: HistoryState<T>, types: HistoryAction<T>[]) {
  return types.reduce((current, action) => reduceHistory(current, action), state);
}

describe("reduceHistory", () => {
  it("undoes, redoes, and clears future on set", () => {
    let state = createHistoryState(1);
    state = reduceHistory(state, { type: "set", value: 2 });
    state = reduceHistory(state, { type: "set", value: 3 });

    expect(state.present).toBe(3);
    expect(state.past).toEqual([1, 2]);

    state = reduceHistory(state, { type: "undo" });
    expect(state.present).toBe(2);
    expect(state.future[state.future.length - 1]).toBe(3);

    state = reduceHistory(state, { type: "redo" });
    expect(state.present).toBe(3);
    expect(state.future).toEqual([]);

    state = reduceHistory(state, { type: "undo" });
    state = reduceHistory(state, { type: "set", value: 9 });
    expect(state.present).toBe(9);
    expect(state.future).toEqual([]);
  });

  it("does not push history when set receives an equal value", () => {
    const equals = (left: { n: number }, right: { n: number }) => left.n === right.n;
    const first = { n: 1 };
    let state = createHistoryState(first);
    state = reduceHistory(state, { type: "set", value: { n: 1 } }, { equals });

    expect(state.past).toEqual([]);
    expect(state.present).toBe(first);
  });

  it("keeps ephemeral updates off the past stack until snapshot", () => {
    let state = createHistoryState(1);
    state = reduceHistory(state, { type: "snapshot" });
    state = reduceHistory(state, { type: "ephemeral", value: 2 });
    state = reduceHistory(state, { type: "ephemeral", value: 3 });

    expect(state.present).toBe(3);
    expect(state.past).toEqual([1]);

    state = reduceHistory(state, { type: "undo" });
    expect(state.present).toBe(1);
  });

  it("does not duplicate a snapshot of the current present", () => {
    let state = createHistoryState(1);
    state = reduceHistory(state, { type: "snapshot" });
    state = reduceHistory(state, { type: "snapshot" });
    expect(state.past).toEqual([1]);
  });

  it("records a snapshot followed by a commit as one undo step", () => {
    const state = walk(createHistoryState(1), [{ type: "snapshot" }, { type: "set", value: 2 }]);
    expect(state.past).toEqual([1]);
    expect(reduceHistory(state, { type: "undo" }).present).toBe(1);
  });

  it("travels several steps back and forward", () => {
    const state = walk(createHistoryState("a"), [
      { type: "set", value: "b" },
      { type: "set", value: "c" },
      { type: "set", value: "d" },
      { type: "travel", steps: -3 },
    ]);
    expect(state.present).toBe("a");
    expect(reduceHistory(state, { type: "travel", steps: 2 }).present).toBe("c");
  });

  it("caps past at HISTORY_LIMIT and still undoes the latest value", () => {
    let state = createHistoryState(0);
    for (let value = 1; value <= HISTORY_LIMIT + 5; value++) {
      state = reduceHistory(state, { type: "set", value });
    }

    expect(state.past).toHaveLength(HISTORY_LIMIT);
    expect(state.past[0]).toBe(5);
    expect(state.present).toBe(HISTORY_LIMIT + 5);

    state = reduceHistory(state, { type: "undo" });
    expect(state.present).toBe(HISTORY_LIMIT + 4);
  });

  it("records a full workspace replace as one past entry", () => {
    const loaded = { ...DEFAULT_GRID_PARAMS, width: 20, depth: 8 };
    const state = reduceHistory(
      createHistoryState(DEFAULT_GRID_PARAMS),
      {
        type: "set",
        value: loaded,
      },
      { equals: gridParamsEqual },
    );

    expect(state.past).toHaveLength(1);
    expect(state.past[0]).toBe(DEFAULT_GRID_PARAMS);
    expect(state.present.width).toBe(20);
  });

  it("is a no-op at the ends of the stacks", () => {
    const start = createHistoryState(1);
    expect(reduceHistory(start, { type: "undo" })).toBe(start);
    expect(reduceHistory(start, { type: "redo" })).toBe(start);
  });
});

describe("history stacks", () => {
  it("stores the next redo at the end of future", () => {
    const state = walk(createHistoryState("a"), [
      { type: "set", value: "b" },
      { type: "set", value: "c" },
      { type: "undo" },
      { type: "undo" },
    ]);

    expect(state.present).toBe("a");
    expect(state.future).toEqual(["c", "b"]);
    expect(reduceHistory(state, { type: "redo" }).present).toBe("b");
  });
});
