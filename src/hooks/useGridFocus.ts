import { useEffect, useState, useRef, useCallback } from 'react'
import type { Program } from '@/api/epg'

export type FocusState = {
  channelIndex: number
  programIndex: number
  /** The "time cursor" — preserved when moving up/down so we land on the right program */
  timeCursor: number
}

export type ScrollTarget = {
  channelIndex: number
  program: Program
}

/**
 * Find the program index whose time range contains `timeCursor`.
 * Falls back to the closest program if none contains it exactly.
 */
function findProgramAtTime(programs: Program[], timeCursor: number): number {
  if (programs.length === 0) return 0
  for (let i = 0; i < programs.length; i++) {
    if (programs[i].start <= timeCursor && programs[i].end > timeCursor) return i
  }
  let best = 0
  let bestDist = Infinity
  for (let i = 0; i < programs.length; i++) {
    const mid = (programs[i].start + programs[i].end) / 2
    const dist = Math.abs(mid - timeCursor)
    if (dist < bestDist) {
      bestDist = dist
      best = i
    }
  }
  return best
}

export function useGridFocus(
  channels: string[],
  programsByChannel: Record<string, Program[]>,
  onScroll: (target: ScrollTarget) => void
) {
  const [focus, setFocus] = useState<FocusState>({
    channelIndex: 0,
    programIndex: 0,
    timeCursor: 0,
  })
  const onScrollRef = useRef(onScroll)
  onScrollRef.current = onScroll
  const channelsRef = useRef(channels)
  channelsRef.current = channels
  const programsRef = useRef(programsByChannel)
  programsRef.current = programsByChannel

  const getPrograms = useCallback(
    (chIdx: number) => {
      const chId = channelsRef.current[chIdx]
      return chId ? (programsRef.current[chId] ?? []) : []
    },
    []
  )

  useEffect(() => {
    if (channels.length === 0) return
    const programs = getPrograms(0)
    if (programs.length > 0) {
      const timeCursor = programs[0].start
      const next: FocusState = { channelIndex: 0, programIndex: 0, timeCursor }
      setFocus(next)
      onScrollRef.current({ channelIndex: 0, program: programs[0] })
    }
    // Only run on initial data load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channels.length > 0])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return
      const channels = channelsRef.current
      if (channels.length === 0) return

      setFocus((prev) => {
        const programs = getPrograms(prev.channelIndex)
        let next: FocusState

        switch (e.key) {
          case 'ArrowLeft': {
            e.preventDefault()
            const newIdx = Math.max(0, prev.programIndex - 1)
            const p = programs[newIdx]
            if (!p) return prev
            next = { channelIndex: prev.channelIndex, programIndex: newIdx, timeCursor: p.start }
            break
          }
          case 'ArrowRight': {
            e.preventDefault()
            const newIdx = Math.min(programs.length - 1, prev.programIndex + 1)
            const p = programs[newIdx]
            if (!p) return prev
            next = { channelIndex: prev.channelIndex, programIndex: newIdx, timeCursor: p.start }
            break
          }
          case 'ArrowUp': {
            e.preventDefault()
            const newCh = Math.max(0, prev.channelIndex - 1)
            if (newCh === prev.channelIndex) return prev
            const newPrograms = getPrograms(newCh)
            const pIdx = findProgramAtTime(newPrograms, prev.timeCursor)
            next = { channelIndex: newCh, programIndex: pIdx, timeCursor: prev.timeCursor }
            break
          }
          case 'ArrowDown': {
            e.preventDefault()
            const newCh = Math.min(channels.length - 1, prev.channelIndex + 1)
            if (newCh === prev.channelIndex) return prev
            const newPrograms = getPrograms(newCh)
            const pIdx = findProgramAtTime(newPrograms, prev.timeCursor)
            next = { channelIndex: newCh, programIndex: pIdx, timeCursor: prev.timeCursor }
            break
          }
          default:
            return prev
        }

        const targetProgram = getPrograms(next.channelIndex)[next.programIndex]
        if (targetProgram) {
          onScrollRef.current({ channelIndex: next.channelIndex, program: targetProgram })
        }
        return next
      })
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [getPrograms])

  return { focus }
}
