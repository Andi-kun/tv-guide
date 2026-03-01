import { memo } from 'react'
import type { ProgramBlockProps } from './types'

export const ProgramBlock = memo(function ProgramBlock({
  program,
  leftPercent,
  widthPercent,
  isFocused,
}: ProgramBlockProps) {
  return (
    <div
      className={`absolute top-1 bottom-1 rounded px-2 flex items-center overflow-hidden ${
        isFocused
          ? 'bg-primary/40 ring-2 ring-primary ring-inset z-10'
          : 'bg-slate-700 hover:bg-slate-600'
      }`}
      style={{
        left: `calc(${leftPercent}% + 2px)`,
        width: `calc(${widthPercent}% - 4px)`,
        minWidth: 2,
      }}
    >
      <span className="truncate text-sm">{program.title}</span>
    </div>
  )
})
