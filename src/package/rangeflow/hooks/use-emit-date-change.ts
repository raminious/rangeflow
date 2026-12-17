import { useLayoutEffect } from 'react'

import { useRangeFlowEvents } from './use-rangeflow-events'
import { useRangeFlowStoreApi } from './use-rangeflow-store-api'

export function useEmitDateChange() {
  const store = useRangeFlowStoreApi()
  const { onChange } = useRangeFlowEvents()

  // Layout effect: subscribes before the slider's mount effect adjusts the starting dates, so that change is reported too.
  useLayoutEffect(() => {
    return store.subscribe((state, prev) => {
      const next = state.selected_date
      const last = prev.selected_date

      // Dragging writes a new object on every pointer move; only emit real date changes.
      if (next.from.getTime() !== last.from.getTime() || next.to.getTime() !== last.to.getTime()) {
        onChange(state.selected_date)
      }
    })
  }, [store, onChange])
}
