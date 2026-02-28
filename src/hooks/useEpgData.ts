import { useQueries } from '@tanstack/react-query'
import { useMemo } from 'react'
import { fetchEpg, type Program, type EPGData } from '@/api/epg'
import { getHourAlignedTimestamp, ONE_HOUR_MS } from '@/lib/time'

const HOURS_TO_LOAD = 6

function mergeEpgSlices(slices: (EPGData | undefined)[]): EPGData {
  const merged: EPGData = {}
  const seenIds = new Set<number>()
  for (const slice of slices) {
    if (!slice) continue
    for (const [channel, programs] of Object.entries(slice)) {
      if (!merged[channel]) merged[channel] = []
      for (const p of programs) {
        if (!seenIds.has(p.programId)) {
          seenIds.add(p.programId)
          merged[channel].push(p)
        }
      }
    }
  }
  for (const channel of Object.keys(merged)) {
    merged[channel].sort((a, b) => a.start - b.start)
  }
  return merged
}

export function useEpgData(initialTimestamp: number) {
  const startHour = getHourAlignedTimestamp(initialTimestamp)
  const hourStamps = useMemo(() => {
    const stamps: number[] = []
    for (let i = 0; i < HOURS_TO_LOAD; i++) {
      stamps.push(startHour + i * ONE_HOUR_MS)
    }
    return stamps
  }, [startHour])

  const queries = useQueries({
    queries: hourStamps.map((ts) => ({
      queryKey: ['epg', ts] as const,
      queryFn: () => fetchEpg(ts),
    })),
  })

  const isLoading = queries.some((q) => q.isLoading)
  const isError = queries.some((q) => q.isError)
  const error = queries.find((q) => q.error)?.error

  const allData = queries.every((q) => q.data) ? queries.map((q) => q.data!) : null
  const { programsByChannel, channels, timeRange } = useMemo(() => {
    if (!allData) {
      return {
        programsByChannel: {} as Record<string, Program[]>,
        channels: [] as string[],
        timeRange: { start: startHour, end: startHour + HOURS_TO_LOAD * ONE_HOUR_MS },
      }
    }
    const merged = mergeEpgSlices(allData)
    const chans = Object.keys(merged).sort(
      (a, b) => parseInt(a, 10) - parseInt(b, 10)
    )
    return {
      programsByChannel: merged as Record<string, Program[]>,
      channels: chans,
      timeRange: {
        start: startHour,
        end: startHour + HOURS_TO_LOAD * ONE_HOUR_MS,
      },
    }
  }, [allData, startHour])

  return {
    programsByChannel,
    channels,
    timeRange,
    isLoading,
    isError,
    error,
  }
}
