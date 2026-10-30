import { useState, useCallback } from "react";
import {
  createHistoryState,
  reduceHistory,
  type HistoryAction,
  type HistoryState,
} from "../lib/history";

export function useHistory<T>(initialPresent: T, equals?: (left: T, right: T) => boolean) {
  const [state, setState] = useState<HistoryState<T>>(() => createHistoryState(initialPresent));

  const canUndo = state.past.length > 0;
  const canRedo = state.future.length > 0;

  const dispatch = useCallback(
    (action: HistoryAction<T>) => {
      setState((currentState) => reduceHistory(currentState, action, { equals }));
    },
    [equals],
  );

  const undo = useCallback(() => {
    dispatch({ type: "undo" });
  }, [dispatch]);

  const redo = useCallback(() => {
    dispatch({ type: "redo" });
  }, [dispatch]);

  const travel = useCallback(
    (steps: number) => {
      dispatch({ type: "travel", steps });
    },
    [dispatch],
  );

  const set = useCallback(
    (newPresent: T | ((curr: T) => T)) => {
      setState((currentState) => {
        const value =
          typeof newPresent === "function"
            ? (newPresent as (curr: T) => T)(currentState.present)
            : newPresent;
        return reduceHistory(currentState, { type: "set", value }, { equals });
      });
    },
    [equals],
  );

  const setEphemeral = useCallback(
    (newPresent: T | ((curr: T) => T)) => {
      setState((currentState) => {
        const value =
          typeof newPresent === "function"
            ? (newPresent as (curr: T) => T)(currentState.present)
            : newPresent;
        return reduceHistory(currentState, { type: "ephemeral", value }, { equals });
      });
    },
    [equals],
  );

  const saveSnapshot = useCallback(() => {
    dispatch({ type: "snapshot" });
  }, [dispatch]);

  return {
    state: state.present,
    set,
    setEphemeral,
    saveSnapshot,
    undo,
    redo,
    travel,
    canUndo,
    canRedo,
    historyState: state,
  };
}
