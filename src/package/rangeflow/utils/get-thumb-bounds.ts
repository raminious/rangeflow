import { SLIDER_THUMB_MIN_SIZE } from '../constants/slider'
import type { Bounds, DateRange } from '../types'
import { interpolate } from './interpolate'
import { normalizeDateRange } from './normalize-date-range'

const toVisual = interpolate([1, 100], [SLIDER_THUMB_MIN_SIZE, 100])

// Thumb min/max width in % of the track, from the `duration` bounds in days.
export function getThumbBounds(range: DateRange, duration?: Bounds) {
  const { start, end } = normalizeDateRange(range)
  const daysInRange = Math.max(end.diff(start, 'day') + 1, 1)

  return {
    min: duration?.min
      ? Math.min(toVisual((duration.min * 100) / daysInRange), 100)
      : SLIDER_THUMB_MIN_SIZE,
    max: duration?.max ? Math.min(toVisual((duration.max * 100) / daysInRange), 100) : 100
  }
}
