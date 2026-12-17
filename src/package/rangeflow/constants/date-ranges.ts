import dayjs from 'dayjs'

import type { RangeListItem } from '../types'

// A function, not a constant: "today" must be taken when a picker is created,
// not when the module loads (a server process or an open tab can outlive the day).
export function getDefaultRanges(): RangeListItem[] {
  const today = dayjs()

  return [
    {
      label: '2 Weeks',
      from: today.subtract(1, 'weeks').toDate(),
      to: today.add(1, 'weeks').toDate()
    },
    {
      label: '30 Days',
      from: today.subtract(15, 'day').toDate(),
      to: today.add(15, 'day').toDate()
    },
    {
      label: '90 Days',
      from: today.subtract(45, 'day').toDate(),
      to: today.add(45, 'day').toDate()
    },
    {
      label: '6 Months',
      from: today.subtract(3, 'months').toDate(),
      to: today.add(3, 'months').toDate()
    },
    {
      label: '1 Year',
      from: today.subtract(6, 'months').toDate(),
      to: today.add(6, 'months').toDate()
    }
  ]
}
