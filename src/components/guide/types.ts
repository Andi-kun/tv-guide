import type { Program } from "@/api/epg";

export type ProgramBlockProps = {
  program: Program;
  leftPercent: number;
  widthPercent: number;
  isFocused: boolean;
};

export type VisibleRange = {
  startPx: number;
  endPx: number;
};

export type TimelineRowProps = {
  channelId: string;
  programs: Program[];
  timeRangeStart: number;
  timeRangeEnd: number;
  totalTimeWidth: number;
  isFocusedRow: boolean;
  focusedProgramIndex: number;
  visibleRange: VisibleRange;
  clampLeft: boolean;
  clampRight: boolean;
};

export type TimeHeaderProps = {
  timeSlots: number[];
  visibleRange: VisibleRange;
};

/** Props for CurrentTimeLine */
export type CurrentTimeLineProps = {
  left: number;
};
