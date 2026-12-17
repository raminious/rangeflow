import dayjs from 'dayjs'
import { useMemo } from 'react'

import { useDaysInRange } from '../../hooks/use-days-in-range'
import { useRangeFlowStore } from '../../hooks/use-rangeflow-store'
import { DoubleChevronLeftIcon } from '../../icons/DoubleChevronLeftIcon'
import { DoubleChevronRightIcon } from '../../icons/DoubleChevronRightIcon'
import { createSliderValues } from '../../utils/create-slider-values'
import { DateTickers } from './DateTickers'
import { RangeStepButton } from './RangeStepButton'
import { Slider } from './Slider'

export function SliderTrack() {
  const update = useRangeFlowStore(state => state.update)
  const range = useRangeFlowStore(state => state.range)
  const daysInRange = useDaysInRange(range)

  const disabledBefore = useRangeFlowStore(state => state.disabled?.before)
  const disabledAfter = useRangeFlowStore(state => state.disabled?.after)

  const canMoveBackward = useMemo(
    () => !disabledBefore || dayjs(range.from).isAfter(disabledBefore),
    [range.from, disabledBefore]
  )

  const canMoveForward = useMemo(
    () => !disabledAfter || dayjs(range.to).isBefore(disabledAfter),
    [range.to, disabledAfter]
  )

  const handleMoveBackward = () => {
    update(state => {
      const next = dayjs(state.range.from).subtract(daysInRange / 2, 'day')

      const nextRange = {
        from:
          disabledBefore && next.isBefore(disabledBefore)
            ? dayjs(disabledBefore).toDate()
            : next.toDate(),
        to: state.range.to
      }

      return {
        range: nextRange,
        slider: createSliderValues(nextRange, state.selected_date)
      }
    })
  }

  const handleMoveForward = () => {
    update(state => {
      const next = dayjs(state.range.to).add(daysInRange / 2, 'day')
      const newRange = {
        from: state.range.from,
        to:
          disabledAfter && next.isAfter(disabledAfter)
            ? dayjs(disabledAfter).toDate()
            : next.toDate()
      }
      return { range: newRange, slider: createSliderValues(newRange, state.selected_date) }
    })
  }

  return (
    <div className="flex items-center select-none">
      {canMoveBackward ? (
        <RangeStepButton label="Show earlier dates" onClick={handleMoveBackward}>
          <DoubleChevronLeftIcon />
        </RangeStepButton>
      ) : null}

      <div className="relative flex-1 px-2">
        <Slider />
        <DateTickers />
      </div>

      {canMoveForward ? (
        <RangeStepButton label="Show later dates" onClick={handleMoveForward}>
          <DoubleChevronRightIcon />
        </RangeStepButton>
      ) : null}
    </div>
  )
}
