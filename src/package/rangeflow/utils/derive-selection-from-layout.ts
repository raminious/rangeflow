import type { SliderValues } from '../context/root'
import type { DateRange } from '../types'
import { clamp } from './clamp'
import { getDayScale } from './get-day-scale'
import { normalizeDateRange } from './normalize-date-range'

// Inverse of createSliderValues: given a slider layout and the active range,
// compute the calendar-day selection it implies.
export function deriveSelectionFromLayout({ size, left, right }: SliderValues, range: DateRange) {
  const { start, end } = normalizeDateRange(range)
  // normalizeDateRange guarantees valid dates, so the diff is always finite.
  const daysInRange = Math.max(end.diff(start, 'day') + 1, 1)
  const { extra, perDay } = getDayScale(daysInRange)

  const safeSize = Number.isFinite(size) ? size : 0
  const safeLeft = Number.isFinite(left) ? left : 0

  // Days come from the thumb width alone, so translating the thumb never changes its length.
  const totalDays = clamp(Math.round((safeSize - extra) / perDay), 1, daysInRange)
  const startDay = clamp(Math.round(safeLeft / perDay), 0, daysInRange - totalDays)

  return {
    size,
    left,
    right,
    from: start.add(startDay, 'day').toDate(),
    to: start.add(startDay + totalDays - 1, 'day').toDate()
  }
}
