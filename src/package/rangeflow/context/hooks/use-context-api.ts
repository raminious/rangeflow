import { useEffect } from 'react'

import type { RangeFlowApi } from '../../types'
import type { RangeFlowStore } from '../root'

export function useContextApi(store: RangeFlowStore, api?: RangeFlowApi) {
  useEffect(() => {
    if (!api) {
      return
    }

    const storeRef = api.__internal.store
    storeRef.current = store

    return () => {
      storeRef.current = null
    }
  }, [api, store])
}
