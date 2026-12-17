import dayjs from 'dayjs'

import type { DateRange } from '../types'
import { clamp } from './clamp'
import { getDayScale } from './get-day-scale'
import { normalizeDateRange } from './normalize-date-range'

export function createSliderValues(
  range: DateRange,
  selected: {
    from: Date
    to: Date
  }
) {
  const { start: rangeStart, end: rangeEnd } = normalizeDateRange(range)

  // normalizeDateRange guarantees valid dates, so every diff below is finite.
  const daysInRange = Math.max(rangeEnd.diff(rangeStart, 'day') + 1, 1)

  const fromDay = dayjs(selected.from)
  const toDay = dayjs(selected.to)
  const safeFrom = fromDay.isValid() ? fromDay.startOf('day') : rangeStart
  let safeTo = toDay.isValid() ? toDay.startOf('day') : safeFrom

  if (safeTo.isBefore(safeFrom)) {
    safeTo = safeFrom
  }

  const selectedDays = clamp(safeTo.diff(safeFrom, 'day') + 1, 1, daysInRange)
  const pastDays = clamp(safeFrom.diff(rangeStart, 'day'), 0, daysInRange - selectedDays)
  const { extra, perDay } = getDayScale(daysInRange)

  const size = extra + selectedDays * perDay
  const left = pastDays * perDay

  return {
    size,
    left,
    right: Math.max(100 - left - size, 0)
  }
}
