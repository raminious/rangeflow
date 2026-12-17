import { SLIDER_THUMB_MIN_SIZE } from '../constants/slider'
import type { SliderValues } from '../context/root'
import type { DateRange } from '../types'
import { clamp } from './clamp'
import { interpolate } from './interpolate'
import { normalizeDateRange } from './normalize-date-range'

// Inverse of the `toVisual` mapping in createSliderValues: [MIN, 100] → [1, 100].
const fromVisual = interpolate([SLIDER_THUMB_MIN_SIZE, 100], [1, 100])

// Inverse of createSliderValues: given a slider layout and the active range,
// compute the slider percentages and the calendar-day selection they imply.
export function deriveSelectionFromLayout({ size, left, right }: SliderValues, range: DateRange) {
  const { start, end } = normalizeDateRange(range)
  // normalizeDateRange guarantees valid dates, so the diff is always finite.
  const daysInRange = Math.max(end.diff(start, 'day') + 1, 1)

  const safeSize = Number.isFinite(size) ? size : SLIDER_THUMB_MIN_SIZE
  const safeLeft = Number.isFinite(left) ? left : 0
  const actualSize = fromVisual(safeSize)
  const actualLeft = safeLeft + (safeSize - actualSize)

  // Undo the inflation createSliderValues applied to size (absorbed by the
  // left spacer). The right spacer is already unscaled, so no inversion there.

  // Derive totalDays from the thumb width (the authoritative value), not from
  // the leftover between startDay and trailingDays — otherwise independent
  // rounding of the two spacers can flip the selection length by ±1 day
  // while the user is only translating the thumb across the track.
  const totalDays =
    Math.round(safeSize) <= SLIDER_THUMB_MIN_SIZE
      ? 1
      : Math.max(Math.round((actualSize * daysInRange) / 100), 1)

  const startDay = clamp(
    Math.round((actualLeft * daysInRange) / 100),
    0,
    Math.max(daysInRange - totalDays, 0)
  )

  return {
    size,
    left,
    right,
    from: start.add(startDay, 'day').toDate(),
    to: start.add(startDay + totalDays - 1, 'day').toDate()
  }
}
