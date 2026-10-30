export const HISTORY_LIMIT = 50;

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

export type HistoryAction<T> =
  | { type: "undo" }
  | { type: "redo" }
  | { type: "set"; value: T }
  | { type: "ephemeral"; value: T }
  | { type: "snapshot" }
  | { type: "travel"; steps: number };

export interface HistoryOptions<T> {
  limit?: number;
  equals?: (left: T, right: T) => boolean;
}

export function createHistoryState<T>(present: T): HistoryState<T> {
  return { past: [], present, future: [] };
}

function trimPast<T>(past: T[], limit: number): T[] {
  if (past.length <= limit) return past;
  return past.slice(past.length - limit);
}

export function reduceHistory<T>(
  state: HistoryState<T>,
  action: HistoryAction<T>,
  options: HistoryOptions<T> = {},
): HistoryState<T> {
  const equals = options.equals ?? Object.is;
  const limit = options.limit ?? HISTORY_LIMIT;

  switch (action.type) {
    case "undo": {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [...state.future, state.present],
      };
    }
    case "redo": {
      if (state.future.length === 0) return state;
      const next = state.future[state.future.length - 1];
      return {
        past: trimPast([...state.past, state.present], limit),
        present: next,
        future: state.future.slice(0, -1),
      };
    }
    case "set": {
      if (equals(action.value, state.present)) return state;
      // A snapshot already saved the present when an interaction started.
      const lastPast = state.past[state.past.length - 1];
      const saved = lastPast !== undefined && equals(lastPast, state.present);
      return {
        past: saved ? state.past : trimPast([...state.past, state.present], limit),
        present: action.value,
        future: [],
      };
    }
    case "travel": {
      const step: HistoryAction<T> = { type: action.steps < 0 ? "undo" : "redo" };
      let next = state;
      for (let index = 0; index < Math.abs(action.steps); index++) {
        next = reduceHistory(next, step, options);
      }
      return next;
    }
    case "ephemeral": {
      return { ...state, present: action.value };
    }
    case "snapshot": {
      const lastPast = state.past[state.past.length - 1];
      if (lastPast !== undefined && equals(lastPast, state.present)) return state;
      return {
        past: trimPast([...state.past, state.present], limit),
        present: state.present,
        future: [],
      };
    }
  }
}
