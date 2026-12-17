import type { Bounds, DateRange } from '../types'
import type { DragMode } from './next-slider-values'
import { normalizeDateRange } from './normalize-date-range'

// Keyboard steps work in days: shift the selection's start, end or both by
// `days`, or return null if the result leaves the range or the duration bounds.
export function shiftSelection(
  selected: DateRange,
  mode: DragMode,
  days: number,
  range: DateRange,
  duration?: Bounds
): DateRange | null {
  const { start, end } = normalizeDateRange(range)
  const current = normalizeDateRange(selected)
  const from = mode === 'end' ? current.start : current.start.add(days, 'day')
  const to = mode === 'start' ? current.end : current.end.add(days, 'day')
  const length = to.diff(from, 'day') + 1

  if (from.isBefore(start) || to.isAfter(end)) {
    return null
  }

  if (length < Math.max(duration?.min ?? 1, 1) || (duration?.max && length > duration.max)) {
    return null
  }

  return { from: from.toDate(), to: to.toDate() }
}
