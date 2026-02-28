import { fetchEpg, type EPGData, type Program } from "@/api/epg";
import { getHourAlignedTimestamp, ONE_HOUR_MS } from "@/lib/time";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";

const INITIAL_HOURS = 6;
const PREFETCH_HOURS = 3;

// ── Helpers ──────────────────────────────────────────────────────────

function getMidnight(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** The mock covers [midnight − 2 days, midnight + 3 days). */
function getTimeBoundaries(): { start: number; end: number } {
  const midnight = getMidnight(Date.now());
  return {
    start: midnight - 2 * 24 * ONE_HOUR_MS,
    end: midnight + 3 * 24 * ONE_HOUR_MS,
  };
}

/** Build an array of hour-aligned timestamps covering [from, to). */
function buildHourStamps(from: number, to: number): number[] {
  const stamps: number[] = [];
  for (let t = from; t < to; t += ONE_HOUR_MS) stamps.push(t);
  return stamps;
}

/** Merge multiple 1-hour EPG slices into a single map, deduplicating by programId. */
function mergeSlices(slices: EPGData[]): Record<string, Program[]> {
  const merged: Record<string, Program[]> = {};
  const seen = new Set<number>();

  for (const slice of slices) {
    for (const [ch, programs] of Object.entries(slice)) {
      if (!merged[ch]) merged[ch] = [];
      for (const p of programs) {
        if (seen.has(p.programId)) continue;
        seen.add(p.programId);
        merged[ch].push(p);
      }
    }
  }

  for (const ch of Object.keys(merged)) {
    merged[ch].sort((a, b) => a.start - b.start);
  }
  return merged;
}

// ── Hook ─────────────────────────────────────────────────────────────

export function useEpgData(initialTimestamp: number) {
  const timeBoundaries = useMemo(getTimeBoundaries, []);
  const queryClient = useQueryClient();

  const clampStart = (ts: number) => Math.max(timeBoundaries.start, ts);
  const clampEnd = (ts: number) => Math.min(timeBoundaries.end, ts);

  // Current loaded window (grows as the user navigates)
  const anchor = getHourAlignedTimestamp(initialTimestamp);
  const [windowStart, setWindowStart] = useState(clampStart(anchor));
  const [windowEnd, setWindowEnd] = useState(
    clampEnd(anchor + INITIAL_HOURS * ONE_HOUR_MS),
  );

  const canExpandLeft = windowStart > timeBoundaries.start;
  const canExpandRight = windowEnd < timeBoundaries.end;

  // ── Prefetch adjacent hours on mount ──
  const prefetchRange = useCallback(
    (from: number, to: number) => {
      for (const ts of buildHourStamps(from, to)) {
        queryClient.prefetchQuery({
          queryKey: ["epg", ts],
          queryFn: () => fetchEpg(ts),
          staleTime: Infinity,
        });
      }
    },
    [queryClient],
  );

  useEffect(() => {
    prefetchRange(
      clampStart(windowStart - PREFETCH_HOURS * ONE_HOUR_MS),
      windowStart,
    );
    prefetchRange(
      windowEnd,
      clampEnd(windowEnd + PREFETCH_HOURS * ONE_HOUR_MS),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Expand window (called when user approaches the edge) ──
  const expandLeft = useCallback(() => {
    setWindowStart((prev) => {
      const next = clampStart(prev - PREFETCH_HOURS * ONE_HOUR_MS);
      if (next === prev) return prev;
      prefetchRange(next, prev);
      return next;
    });
  }, [prefetchRange, timeBoundaries.start]);

  const expandRight = useCallback(() => {
    setWindowEnd((prev) => {
      const next = clampEnd(prev + PREFETCH_HOURS * ONE_HOUR_MS);
      if (next === prev) return prev;
      prefetchRange(prev, next);
      return next;
    });
  }, [prefetchRange, timeBoundaries.end]);

  // ── Fetch all hours in the current window ──
  const hourStamps = useMemo(
    () => buildHourStamps(windowStart, windowEnd),
    [windowStart, windowEnd],
  );

  const queries = useQueries({
    queries: hourStamps.map((ts) => ({
      queryKey: ["epg", ts] as const,
      queryFn: () => fetchEpg(ts),
      staleTime: Infinity,
    })),
  });

  const isLoading = queries.length > 0 && queries.every((q) => q.isLoading);
  const isError = queries.some((q) => q.isError);
  const loadedSlices = queries.filter((q) => q.data).map((q) => q.data!);

  // ── Derive merged data ──
  const { programsByChannel, channels } = useMemo(() => {
    if (loadedSlices.length === 0) {
      return {
        programsByChannel: {} as Record<string, Program[]>,
        channels: [] as string[],
      };
    }
    const merged = mergeSlices(loadedSlices);
    const channels = Object.keys(merged).sort((a, b) => Number(a) - Number(b));
    return { programsByChannel: merged, channels };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadedSlices.length, windowStart, windowEnd, timeBoundaries]);

  const timeRange = useMemo(
    () => ({ start: windowStart, end: windowEnd }),
    [windowStart, windowEnd],
  );

  return {
    programsByChannel,
    channels,
    timeRange,
    isLoading,
    isError,
    expandLeft,
    expandRight,
    canExpandLeft,
    canExpandRight,
  };
}
