import {
  CHANNEL_COLUMN_WIDTH,
  ROW_HEIGHT,
  SLOT_WIDTH,
} from '@/constants'
import { ProgramBlock } from './ProgramBlock'
import type { TimelineRowProps } from './types'

export function TimelineRow({
  channelId,
  channelIndex,
  programs,
  timeRangeStart,
  timeRangeEnd,
  timeSlotCount,
  focusState,
}: TimelineRowProps) {
  const isFocusedRow = focusState.channelIndex === channelIndex
  return (
    <div className="flex shrink-0 border-b border-slate-700" style={{ height: ROW_HEIGHT }}>
      <div
        className="shrink-0 flex items-center px-3 bg-slate-800 border-r border-slate-700 font-medium sticky left-0 z-30"
        style={{ width: CHANNEL_COLUMN_WIDTH }}
      >
        Chaîne {channelId}
      </div>
      <div
        className="relative shrink-0 bg-slate-800/50"
        style={{ width: timeSlotCount * SLOT_WIDTH }}
      >
        {programs.map((program, idx) => (
          <ProgramBlock
            key={program.programId}
            program={program}
            timeRangeStart={timeRangeStart}
            timeRangeEnd={timeRangeEnd}
            isFocused={isFocusedRow && focusState.programIndex === idx}
          />
        ))}
      </div>
    </div>
  )
}
