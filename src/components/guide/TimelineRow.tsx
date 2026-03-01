import { CHANNEL_COLUMN_WIDTH, ROW_HEIGHT } from "@/constants";
import { memo } from "react";
import { ProgramBlock } from "./ProgramBlock";
import type { TimelineRowProps } from "./types";

export const TimelineRow = memo(function TimelineRow({
  channelId,
  programs,
  timeRangeStart,
  timeRangeEnd,
  totalTimeWidth,
  isFocusedRow,
  focusedProgramIndex,
  visibleRange,
  clampLeft,
  clampRight,
}: TimelineRowProps) {
  const rangeMs = timeRangeEnd - timeRangeStart;

  return (
    <div className="flex" style={{ height: ROW_HEIGHT }}>
      <div
        className="flex items-center px-3 bg-slate-800 border-r border-slate-700 font-medium sticky left-0 z-30"
        style={{ width: CHANNEL_COLUMN_WIDTH }}
      >
        Chaîne {channelId}
      </div>
      <div
        className="relative bg-slate-800/50"
        style={{ width: totalTimeWidth }}
      >
        {programs.map((program, idx) => {
          const clampedStart = clampLeft
            ? Math.max(program.start, timeRangeStart)
            : program.start;
          const clampedEnd = clampRight
            ? Math.min(program.end, timeRangeEnd)
            : program.end;
          const leftPercent = ((clampedStart - timeRangeStart) / rangeMs) * 100;
          const widthPercent = ((clampedEnd - clampedStart) / rangeMs) * 100;

          const leftPx = (leftPercent / 100) * totalTimeWidth;
          const rightPx = leftPx + (widthPercent / 100) * totalTimeWidth;
          if (rightPx < visibleRange.startPx || leftPx > visibleRange.endPx)
            return null;

          return (
            <ProgramBlock
              key={program.programId}
              program={program}
              leftPercent={leftPercent}
              widthPercent={widthPercent}
              isFocused={isFocusedRow && focusedProgramIndex === idx}
            />
          );
        })}
      </div>
    </div>
  );
});
