import type { ProgramBlockProps } from './types'

export function ProgramBlock({
  program,
  timeRangeStart,
  timeRangeEnd,
  isFocused,
}: ProgramBlockProps) {
  const rangeMs = timeRangeEnd - timeRangeStart
  const left = ((program.start - timeRangeStart) / rangeMs) * 100
  const width = ((program.end - program.start) / rangeMs) * 100
  return (
    <div
      className={`absolute top-1 bottom-1 rounded px-2 flex items-center overflow-hidden ${
        isFocused
          ? 'bg-primary/40 ring-2 ring-primary ring-inset z-10'
          : 'bg-slate-700 hover:bg-slate-600'
      }`}
      style={{
        left: `calc(${left}% + 2px)`,
        width: `calc(${width}% - 4px)`,
        minWidth: 2,
      }}
    >
      <span className="truncate text-sm">{program.title}</span>
    </div>
  )
}
