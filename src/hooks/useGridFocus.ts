import type { Program } from '@/api/epg'
import { useEffect, useState, useRef } from 'react'

export type FocusState = {
  channelIndex: number
  programIndex: number
  /** Preserved when moving up/down so we land on the right program */
  timeCursor: number
}

export type ScrollTarget = {
  channelIndex: number
  program: Program
}

type GridFocusOptions = {
  channels: string[]
  programsByChannel: Record<string, Program[]>
  onScroll: (target: ScrollTarget) => void
  onExpandLeft: () => void
  onExpandRight: () => void
  canExpandLeft: boolean
  canExpandRight: boolean
}

const ARROW_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'])
const PREFETCH_THRESHOLD = 3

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

function getPrograms(opts: GridFocusOptions, chIdx: number): Program[] {
  const chId = opts.channels[chIdx]
  return chId ? (opts.programsByChannel[chId] ?? []) : []
}

export function useGridFocus(options: GridFocusOptions) {
  const optionsRef = useRef(options)
  optionsRef.current = options

  const [focus, setFocus] = useState<FocusState>({
    channelIndex: 0,
    programIndex: 0,
    timeCursor: 0,
  })
  const focusRef = useRef(focus)

  const updateFocus = (next: FocusState) => {
    focusRef.current = next
    setFocus(next)
  }

  const initializedRef = useRef(false)

  useEffect(() => {
    const opts = optionsRef.current
    if (opts.channels.length === 0) return

    if (!initializedRef.current) {
      initializedRef.current = true
      const programs = getPrograms(opts, 0)
      if (programs.length > 0) {
        const next: FocusState = { channelIndex: 0, programIndex: 0, timeCursor: programs[0].start }
        updateFocus(next)
        opts.onScroll({ channelIndex: 0, program: programs[0] })
      }
      return
    }

    const prev = focusRef.current
    const programs = getPrograms(opts, prev.channelIndex)
    if (programs.length === 0) return
    const correctedIdx = findProgramAtTime(programs, prev.timeCursor)
    if (correctedIdx !== prev.programIndex) {
      updateFocus({ ...prev, programIndex: correctedIdx })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.channels.length > 0, options.programsByChannel])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !ARROW_KEYS.has(e.key)) return
      const opts = optionsRef.current
      if (opts.channels.length === 0) return
      e.preventDefault()

      const prev = focusRef.current
      let next: FocusState

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const programs = getPrograms(opts, prev.channelIndex)
        const goRight = e.key === 'ArrowRight'
        const nearEdge = goRight
          ? prev.programIndex >= programs.length - 1 - PREFETCH_THRESHOLD
          : prev.programIndex <= PREFETCH_THRESHOLD

        if (nearEdge && (goRight ? opts.canExpandRight : opts.canExpandLeft)) {
          ;(goRight ? opts.onExpandRight : opts.onExpandLeft)()
        }

        const newIdx = prev.programIndex + (goRight ? 1 : -1)
        if (newIdx < 0 || newIdx >= programs.length || !programs[newIdx]) return

        next = { channelIndex: prev.channelIndex, programIndex: newIdx, timeCursor: programs[newIdx].start }
      } else {
        const newCh = e.key === 'ArrowDown'
          ? Math.min(opts.channels.length - 1, prev.channelIndex + 1)
          : Math.max(0, prev.channelIndex - 1)
        if (newCh === prev.channelIndex) return

        const newPrograms = getPrograms(opts, newCh)
        const pIdx = findProgramAtTime(newPrograms, prev.timeCursor)
        next = { channelIndex: newCh, programIndex: pIdx, timeCursor: prev.timeCursor }
      }

      updateFocus(next)
      const program = getPrograms(opts, next.channelIndex)[next.programIndex]
      if (program) opts.onScroll({ channelIndex: next.channelIndex, program })
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return { focus }
}
