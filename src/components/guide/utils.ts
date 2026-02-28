import { SLOT_DURATION_MS } from '@/constants'

/** Build array of timestamps for each slot in [start, end) */
export function getTimeSlots(start: number, end: number): number[] {
  const slots: number[] = []
  for (let t = start; t < end; t += SLOT_DURATION_MS) {
    slots.push(t)
  }
  return slots
}
