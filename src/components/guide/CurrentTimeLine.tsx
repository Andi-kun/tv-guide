import type { CurrentTimeLineProps } from './types'

export function CurrentTimeLine({ left }: CurrentTimeLineProps) {
  return (
    <div
      className="absolute top-0 bottom-0 w-0.5 bg-primary z-10 pointer-events-none"
      style={{ left }}
    />
  )
}
