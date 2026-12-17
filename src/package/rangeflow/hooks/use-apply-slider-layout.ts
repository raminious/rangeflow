import { useEffect } from 'react'

import { useRangeFlowStore } from './use-rangeflow-store'
import { useRangeFlowStoreApi } from './use-rangeflow-store-api'
import { useUpdateSelectedDate } from './use-update-selected-date'

// Re-derives the selected dates (and re-applies the duration bounds) on mount and
// whenever the visible range or the duration bounds change.
export function useApplySliderLayout() {
  const store = useRangeFlowStoreApi()
  const updateSelectedDate = useUpdateSelectedDate()

  const rangeFrom = useRangeFlowStore(state => state.range.from.getTime())
  const rangeTo = useRangeFlowStore(state => state.range.to.getTime())
  const durationMin = useRangeFlowStore(state => state.duration?.min)
  const durationMax = useRangeFlowStore(state => state.duration?.max)

  useEffect(() => {
    updateSelectedDate(store.getState().slider)
  }, [updateSelectedDate, store, rangeFrom, rangeTo, durationMin, durationMax])
}
