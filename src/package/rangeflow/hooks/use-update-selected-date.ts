import { useCallback } from 'react'

import type { RangeFlowStore, SliderValues } from '../context/root'
import { clamp } from '../utils/clamp'
import { deriveSelectionFromLayout } from '../utils/derive-selection-from-layout'
import { getThumbBounds } from '../utils/get-thumb-bounds'
import { useRangeFlowStoreApi } from './use-rangeflow-store-api'

// The single write path from slider values to the store: enforces the
// duration bounds against the current range, then derives the selected dates.
export function applySliderValues(store: RangeFlowStore, slider: SliderValues) {
  const { range, duration, update } = store.getState()
  const bounds = getThumbBounds(range, duration)
  const clampedSize = clamp(slider.size, bounds.min, bounds.max)
  const clampedLeft = clamp(slider.left, 0, 100 - clampedSize)

  const { size, left, right, from, to } = deriveSelectionFromLayout(
    { left: clampedLeft, size: clampedSize, right: 100 - clampedLeft - clampedSize },
    range
  )

  update({
    slider: { size, left, right },
    selected_date: { from, to }
  })
}

export function useUpdateSelectedDate() {
  const store = useRangeFlowStoreApi()

  return useCallback((slider: SliderValues) => applySliderValues(store, slider), [store])
}
