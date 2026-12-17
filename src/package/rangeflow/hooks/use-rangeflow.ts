import { useCallback, useMemo, useRef } from 'react'

import type { RangeFlowStore } from '../context/root'
import type { DateRange, RangeFlowApi } from '../types'
import { createSliderValues } from '../utils/create-slider-values'
import { applySliderValues } from './use-update-selected-date'

export function useRangeFlow(): RangeFlowApi {
  const storeRef = useRef<RangeFlowStore | null>(null)

  const updateRange = useCallback((range: DateRange) => {
    const store = storeRef.current

    if (!store) {
      return
    }

    const { selected_date, update } = store.getState()

    update({ range: { from: range.from, to: range.to } })
    applySliderValues(store, createSliderValues(range, selected_date))
  }, [])

  const updateSelectedDates = useCallback((dates: DateRange) => {
    const store = storeRef.current

    if (!store) {
      return
    }

    applySliderValues(store, createSliderValues(store.getState().range, dates))
  }, [])

  // Same object every render, so passing it to `api` or effect deps causes no re-runs.
  return useMemo(
    () => ({ __internal: { store: storeRef }, updateRange, updateSelectedDates }),
    [updateRange, updateSelectedDates]
  )
}
