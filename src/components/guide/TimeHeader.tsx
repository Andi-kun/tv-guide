import { formatTime } from '@/lib/time'
import { SLOT_WIDTH, CHANNEL_COLUMN_WIDTH } from '@/constants'
import type { TimeHeaderProps } from './types'

export function TimeHeader({
  timeSlots,
  timeSlotCount,
}: TimeHeaderProps) {
  return (
    <div className="flex shrink-0 border-b border-slate-700 bg-slate-800 w-full">
      <div
        className="shrink-0 flex items-center px-3 border-r border-slate-700 bg-slate-800 sticky left-0 z-30"
        style={{ width: CHANNEL_COLUMN_WIDTH }}
      >
        <span className="text-slate-400 text-sm">Chaîne</span>
      </div>
      <div
        className="flex shrink-0 bg-slate-800"
        style={{ width: timeSlotCount * SLOT_WIDTH, minWidth: 0 }}
      >
        {timeSlots.map((ts) => (
          <div
            key={ts}
            className="shrink-0 px-2 flex items-center justify-center text-slate-400 text-xs border-r border-slate-700"
            style={{ width: SLOT_WIDTH }}
          >
            {formatTime(ts)}
          </div>
        ))}
      </div>
    </div>
  )
}
