import {
  CHANNEL_COLUMN_WIDTH,
  HEADER_HEIGHT,
  ROW_HEIGHT,
  SLOT_DURATION_MS,
  SLOT_WIDTH,
} from "@/constants";
import { useEpgData } from "@/hooks/useEpgData";
import { useGridFocus, type ScrollTarget } from "@/hooks/useGridFocus";
import { getStartOfCurrentHour, ONE_HOUR_MS } from "@/lib/time";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CurrentTimeLine } from "./CurrentTimeLine";
import { TimeHeader } from "./TimeHeader";
import { TimelineRow } from "./TimelineRow";
import type { VisibleRange } from "./types";

function getTimeSlots(start: number, end: number): number[] {
  const slots: number[] = [];
  for (let t = start; t < end; t += SLOT_DURATION_MS) {
    slots.push(t);
  }
  return slots;
}

function computeInitialHours(): number {
  const availableWidth = window.innerWidth - CHANNEL_COLUMN_WIDTH;
  const visibleSlots = availableWidth / SLOT_WIDTH;
  const visibleMs = visibleSlots * SLOT_DURATION_MS;
  return Math.ceil(visibleMs / ONE_HOUR_MS) + 1;
}

export default function GuideView() {
  const initialTs = useMemo(() => getStartOfCurrentHour(), []);
  const initialHours = useMemo(computeInitialHours, []);
  const {
    programsByChannel,
    channels,
    timeRange,
    isLoading,
    isError,
    expandLeft,
    expandRight,
    canExpandLeft,
    canExpandRight,
  } = useEpgData(initialTs, initialHours);
  const parentRef = useRef<HTMLDivElement>(null);
  const timeSlots = useMemo(
    () => getTimeSlots(timeRange.start, timeRange.end),
    [timeRange.start, timeRange.end],
  );
  const totalTimeWidth = timeSlots.length * SLOT_WIDTH;

  const rowVirtualizer = useVirtualizer({
    count: channels.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 5,
  });

  const [visibleRange, setVisibleRange] = useState<VisibleRange>({
    startPx: 0,
    endPx: window.innerWidth,
  });

  const handleScroll = useCallback(() => {
    if (!parentRef.current) return;
    const el = parentRef.current;
    setVisibleRange({
      startPx: el.scrollLeft,
      endPx: el.scrollLeft + el.clientWidth - CHANNEL_COLUMN_WIDTH,
    });
  }, []);

  const scrollToTarget = (target: ScrollTarget) => {
    if (!parentRef.current) return;
    const container = parentRef.current;

    const rowTop = HEADER_HEIGHT + target.channelIndex * ROW_HEIGHT;
    const rowBottom = rowTop + ROW_HEIGHT;
    const visibleTop = container.scrollTop + HEADER_HEIGHT;
    const visibleBottom = container.scrollTop + container.clientHeight;

    if (rowTop < visibleTop) {
      container.scrollTop = rowTop - HEADER_HEIGHT;
    } else if (rowBottom > visibleBottom) {
      container.scrollTop = rowBottom - container.clientHeight;
    }

    const rangeMs = timeRange.end - timeRange.start;
    const programLeftPx =
      ((target.program.start - timeRange.start) / rangeMs) * totalTimeWidth;
    const programRightPx =
      ((target.program.end - timeRange.start) / rangeMs) * totalTimeWidth;
    const viewportWidth = container.clientWidth - CHANNEL_COLUMN_WIDTH;

    if (programLeftPx < container.scrollLeft) {
      container.scrollLeft = programLeftPx;
    } else if (programRightPx > container.scrollLeft + viewportWidth) {
      container.scrollLeft = programRightPx - viewportWidth;
    }
  };

  const { focus } = useGridFocus({
    channels,
    programsByChannel,
    onScroll: scrollToTarget,
    onExpandLeft: expandLeft,
    onExpandRight: expandRight,
    canExpandLeft,
    canExpandRight,
  });

  useEffect(() => {
    if (channels.length > 0) {
      parentRef.current?.focus();
    }
  }, [channels.length]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen text-slate-400">
        Chargement du guide...
      </div>
    );
  }
  if (isError) {
    return (
      <div className="flex items-center justify-center h-screen text-red-400">
        Erreur lors du chargement du guide.
      </div>
    );
  }

  const totalWidth = CHANNEL_COLUMN_WIDTH + totalTimeWidth;
  const now = Date.now();
  const showCurrentTimeLine = now >= timeRange.start && now <= timeRange.end;
  const currentTimeLineLeft = showCurrentTimeLine
    ? CHANNEL_COLUMN_WIDTH +
      ((now - timeRange.start) / (timeRange.end - timeRange.start)) *
        totalTimeWidth
    : 0;

  return (
    <div className="h-screen flex flex-col">
      <div
        ref={parentRef}
        className="flex-1 min-h-0 overflow-hidden outline-none focus:ring-2 focus:ring-primary/50 focus:ring-inset"
        tabIndex={0}
        onScroll={handleScroll}
      >
        <div
          className="sticky top-0 z-40 border-b border-slate-700 bg-slate-800"
          style={{ width: totalWidth, height: HEADER_HEIGHT }}
        >
          <TimeHeader timeSlots={timeSlots} visibleRange={visibleRange} />
        </div>
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: totalWidth,
            position: "relative",
          }}
        >
          {showCurrentTimeLine && (
            <CurrentTimeLine left={currentTimeLineLeft} />
          )}
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const channelIndex = virtualRow.index;
            const channelId = channels[channelIndex];
            const programs = programsByChannel[channelId] ?? [];
            return (
              <div
                key={virtualRow.key}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: totalWidth,
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <TimelineRow
                  channelId={channelId}
                  programs={programs}
                  timeRangeStart={timeRange.start}
                  timeRangeEnd={timeRange.end}
                  totalTimeWidth={totalTimeWidth}
                  isFocusedRow={focus.channelIndex === channelIndex}
                  focusedProgramIndex={
                    focus.channelIndex === channelIndex
                      ? focus.programIndex
                      : -1
                  }
                  visibleRange={visibleRange}
                  clampLeft={!canExpandLeft}
                  clampRight={!canExpandRight}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
