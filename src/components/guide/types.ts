import type { Program } from '@/api/epg'
import type { FocusState } from '@/hooks/useGridFocus'

export type { FocusState }

/** Time range in milliseconds */
export type TimeRange = {
  start: number
  end: number
}

/** Props for ProgramBlock */
export type ProgramBlockProps = {
  program: Program
  timeRangeStart: number
  timeRangeEnd: number
  isFocused: boolean
}

/** Props for TimelineRow */
export type TimelineRowProps = {
  channelId: string
  channelIndex: number
  programs: Program[]
  timeRangeStart: number
  timeRangeEnd: number
  timeSlotCount: number
  focusState: FocusState
}

/** Props for TimeHeader */
export type TimeHeaderProps = {
  timeSlots: number[]
  timeSlotCount: number
}

/** Props for CurrentTimeLine */
export type CurrentTimeLineProps = {
  left: number
}
