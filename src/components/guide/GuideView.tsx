import { useRef, useMemo, useEffect } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useEpgData } from '@/hooks/useEpgData'
import { useGridFocus, type ScrollTarget } from '@/hooks/useGridFocus'
import { getStartOfCurrentHour } from '@/lib/time'
import {
  ROW_HEIGHT,
  SLOT_WIDTH,
  CHANNEL_COLUMN_WIDTH,
} from '@/constants'
import { getTimeSlots } from './utils'
import { TimeHeader } from './TimeHeader'
import { TimelineRow } from './TimelineRow'
import { CurrentTimeLine } from './CurrentTimeLine'

const HEADER_HEIGHT = 40

export default function GuideView() {
  const initialTs = useMemo(() => getStartOfCurrentHour(), [])
  const { programsByChannel, channels, timeRange, isLoading, isError } =
    useEpgData(initialTs)
  const parentRef = useRef<HTMLDivElement>(null)
  const timeSlots = useMemo(
    () => getTimeSlots(timeRange.start, timeRange.end),
    [timeRange.start, timeRange.end]
  )
  const timeSlotCount = timeSlots.length
  const totalTimeWidth = timeSlotCount * SLOT_WIDTH

  const rowVirtualizer = useVirtualizer({
    count: 1 + channels.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (index) => (index === 0 ? HEADER_HEIGHT : ROW_HEIGHT),
    overscan: 5,
  })

  const scrollToTarget = (target: ScrollTarget) => {
    if (!parentRef.current) return
    rowVirtualizer.scrollToIndex(target.channelIndex + 1, { align: 'auto' })

    const rangeMs = timeRange.end - timeRange.start
    const programLeftPx =
      ((target.program.start - timeRange.start) / rangeMs) * totalTimeWidth
    const programRightPx =
      ((target.program.end - timeRange.start) / rangeMs) * totalTimeWidth

    const container = parentRef.current
    const visibleWidth = container.clientWidth - CHANNEL_COLUMN_WIDTH

    if (programLeftPx < container.scrollLeft) {
      container.scrollLeft = programLeftPx
    } else if (programRightPx > container.scrollLeft + visibleWidth) {
      container.scrollLeft = programRightPx - visibleWidth
    }
  }

  const { focus } = useGridFocus(channels, programsByChannel, scrollToTarget)

  useEffect(() => {
    if (channels.length > 0) {
      parentRef.current?.focus()
    }
  }, [channels.length])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen text-slate-400">
        Chargement du guide...
      </div>
    )
  }
  if (isError) {
    return (
      <div className="flex items-center justify-center h-screen text-red-400">
        Erreur lors du chargement du guide.
      </div>
    )
  }

  const totalWidth = CHANNEL_COLUMN_WIDTH + totalTimeWidth
  const now = Date.now()
  const showCurrentTimeLine = now >= timeRange.start && now <= timeRange.end
  const currentTimeLineLeft = showCurrentTimeLine
    ? CHANNEL_COLUMN_WIDTH +
      ((now - timeRange.start) / (timeRange.end - timeRange.start)) * totalTimeWidth
    : 0

  return (
    <div className="h-screen flex flex-col">
      <div
        ref={parentRef}
        className="flex-1 overflow-auto outline-none focus:ring-2 focus:ring-primary/50 focus:ring-inset"
        tabIndex={0}
        style={{ minHeight: 0, scrollBehavior: 'auto' }}
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: totalWidth,
            position: 'relative',
          }}
        >
          {showCurrentTimeLine && (
            <CurrentTimeLine left={currentTimeLineLeft} />
          )}
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            if (virtualRow.index === 0) {
              return (
                <div
                  key={virtualRow.key}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: totalWidth,
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                  className="flex shrink-0 border-b border-slate-700 bg-slate-800"
                >
                  <TimeHeader
                    timeSlots={timeSlots}
                    timeSlotCount={timeSlotCount}
                  />
                </div>
              )
            }
            const channelIndex = virtualRow.index - 1
            const channelId = channels[channelIndex]
            const programs = programsByChannel[channelId] ?? []
            return (
              <div
                key={virtualRow.key}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: totalWidth,
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <TimelineRow
                  channelId={channelId}
                  channelIndex={channelIndex}
                  programs={programs}
                  timeRangeStart={timeRange.start}
                  timeRangeEnd={timeRange.end}
                  timeSlotCount={timeSlotCount}
                  focusState={focus}
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
