const ONE_HOUR_MS = 3_600_000;

/** Align timestamp to the start of the hour (e.g. 12:01 → 12:00) */
export function getHourAlignedTimestamp(ts: number): number {
  return Math.floor(ts / ONE_HOUR_MS) * ONE_HOUR_MS;
}

/** Get start of current hour */
export function getStartOfCurrentHour(): number {
  return getHourAlignedTimestamp(Date.now());
}

export function formatTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export { ONE_HOUR_MS };
