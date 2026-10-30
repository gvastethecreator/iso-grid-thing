import React from "react";
import { History } from "lucide-react";
import SidebarPanel from "./FloatingPanel";
import { describeChange } from "../../lib/historyLabels";
import type { HistoryState } from "../../lib/history";
import type { GridParams } from "../../types";

interface HistoryPanelProps {
  history: HistoryState<GridParams>;
  onTravel: (steps: number) => void;
}

export default function HistoryPanel({ history, onTravel }: HistoryPanelProps) {
  // Oldest first: past, present, then the redo stack (whose next step sits at the end).
  const states = [...history.past, history.present, ...[...history.future].reverse()];
  const current = history.past.length;
  const entries = states.map((state, index) => ({
    index,
    label: index === 0 ? "Start" : describeChange(states[index - 1], state),
  }));

  return (
    <SidebarPanel title="History" icon={<History size={16} />}>
      <ol aria-label="Undo history" className="flex max-h-64 flex-col-reverse overflow-y-auto">
        {entries.map(({ index, label }) => (
          <li key={index}>
            <button
              type="button"
              onClick={() => onTravel(index - current)}
              aria-current={index === current ? "step" : undefined}
              className={`w-full truncate rounded-sm px-2 py-1 text-left text-xs transition-colors ${
                index === current
                  ? "bg-indigo-500/20 text-indigo-200"
                  : index > current
                    ? "text-zinc-600 hover:bg-white/5 hover:text-zinc-400"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
              }`}
            >
              {label}
            </button>
          </li>
        ))}
      </ol>
    </SidebarPanel>
  );
}
