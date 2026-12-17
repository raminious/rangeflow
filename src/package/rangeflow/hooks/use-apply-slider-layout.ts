import { startTransition, useEffect } from 'react'

import { useRangeFlowStore } from './use-rangeflow-store'
import { useRangeFlowStoreApi } from './use-rangeflow-store-api'
import { useUpdateSelectedDate } from './use-update-selected-date'

// Re-derives the selected dates (and re-applies the duration bounds) whenever
// the visible range changes.
export function useApplySliderLayout() {
  const store = useRangeFlowStoreApi()
  const updateSelectedDate = useUpdateSelectedDate()

  const rangeFrom = useRangeFlowStore(state => state.range.from.getTime())
  const rangeTo = useRangeFlowStore(state => state.range.to.getTime())

  useEffect(() => {
    startTransition(() => {
      updateSelectedDate(store.getState().slider)
    })
  }, [updateSelectedDate, store, rangeFrom, rangeTo])
}
