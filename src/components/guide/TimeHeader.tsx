import { memo } from "react";
import { CHANNEL_COLUMN_WIDTH, SLOT_WIDTH } from "@/constants";
import { formatTime } from "@/lib/time";
import type { TimeHeaderProps } from "./types";

export const TimeHeader = memo(function TimeHeader({
  timeSlots,
  visibleRange,
}: TimeHeaderProps) {
  const totalTimeWidth = timeSlots.length * SLOT_WIDTH;

  return (
    <div className="flex h-full border-b border-slate-700 bg-slate-800">
      <div
        className="flex items-center px-3 border-r border-slate-700 sticky left-0 z-30 bg-slate-800"
        style={{ width: CHANNEL_COLUMN_WIDTH }}
      >
        <span className="text-slate-400 text-sm">Chaîne</span>
      </div>
      <div className="relative" style={{ width: totalTimeWidth }}>
        {timeSlots.map((ts, i) => {
          const left = i * SLOT_WIDTH;
          if (left + SLOT_WIDTH < visibleRange.startPx || left > visibleRange.endPx)
            return null;
          return (
            <div
              key={ts}
              className="absolute top-0 bottom-0 px-2 flex items-center justify-center text-slate-400 text-xs border-r border-slate-700"
              style={{ left, width: SLOT_WIDTH }}
            >
              {formatTime(ts)}
            </div>
          );
        })}
      </div>
    </div>
  );
});
