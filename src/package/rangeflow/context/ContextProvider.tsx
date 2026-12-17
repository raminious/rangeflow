import { type ReactNode, useEffect, useMemo, useState } from 'react'

import { getDefaultRanges } from '../constants/date-ranges'
import type { RangeFlowProps } from '../types'
import { createSliderValues } from '../utils/create-slider-values'
import { useContextApi } from './hooks/use-context-api'
import { useContextEvents } from './hooks/use-context-events'
import { useContextSlots } from './hooks/use-context-slots'
import { createRangeFlowStore, RangeFlowContext } from './root'

interface Props extends RangeFlowProps {
  children: ReactNode
}

export function ContextProvider({
  children,
  defaultRange,
  defaultSelected,
  disabled,
  duration,
  calendar = true,
  ranges,
  CalendarProps,
  Slots,
  api,
  onChange
}: Props) {
  const contextEvents = useContextEvents({ onChange })
  const contextSlots = useContextSlots(Slots)
  const [defaultRanges] = useState(getDefaultRanges)
  const rangeList = ranges ?? defaultRanges

  const [store] = useState(() =>
    createRangeFlowStore({
      ranges: rangeList,
      disabled,
      duration,
      calendar,
      range: defaultRange,
      selected_date: defaultSelected,
      slider: createSliderValues(defaultRange, defaultSelected),
      CalendarProps
    })
  )

  // create context api
  useContextApi(store, api)

  // defaultRange/defaultSelected only seed the store; these props stay live.
  useEffect(() => {
    store.setState({ ranges: rangeList, disabled, duration, calendar, CalendarProps })
  }, [store, rangeList, disabled, duration, calendar, CalendarProps])

  const contextValue = useMemo(
    () => ({
      store,
      events: contextEvents,
      slots: contextSlots
    }),
    [store, contextEvents, contextSlots]
  )

  return <RangeFlowContext.Provider value={contextValue}>{children}</RangeFlowContext.Provider>
}
