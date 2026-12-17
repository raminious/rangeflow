import type { Bounds, DateRange } from '../types'
import { clamp } from './clamp'
import { getDayScale } from './get-day-scale'
import { normalizeDateRange } from './normalize-date-range'

// Thumb min/max width in % of the track, from the `duration` bounds in days.
export function getThumbBounds(range: DateRange, duration?: Bounds) {
  const { start, end } = normalizeDateRange(range)
  const daysInRange = Math.max(end.diff(start, 'day') + 1, 1)
  const { extra, perDay } = getDayScale(daysInRange)
  const sizeOf = (days: number) => extra + clamp(days, 1, daysInRange) * perDay

  return {
    min: sizeOf(duration?.min || 1),
    max: sizeOf(duration?.max || daysInRange)
  }
}
