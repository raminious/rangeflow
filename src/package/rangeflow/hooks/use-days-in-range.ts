import type { DateRange } from '../types'
import { normalizeDateRange } from '../utils/normalize-date-range'

export function useDaysInRange(range: DateRange) {
  // normalizeDateRange guarantees valid dates, so the diff is always finite.
  const { start, end } = normalizeDateRange(range)
  return Math.max(end.diff(start, 'day') + 1, 1)
}
