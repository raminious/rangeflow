import { clsx } from 'clsx'
import dayjs from 'dayjs'
import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react'

import type { SliderValues } from '../../../context/root'
import { useApplySliderLayout } from '../../../hooks/use-apply-slider-layout'
import { useRangeFlowStore } from '../../../hooks/use-rangeflow-store'
import { useRangeFlowStoreApi } from '../../../hooks/use-rangeflow-store-api'
import { useUpdateSelectedDate } from '../../../hooks/use-update-selected-date'
import { createSliderValues } from '../../../utils/create-slider-values'
import { getThumbBounds } from '../../../utils/get-thumb-bounds'
import { type DragMode, nextSliderValues } from '../../../utils/next-slider-values'
import { shiftSelection } from '../../../utils/shift-selection'
import { SliderThumb } from './SliderThumb'

const KEY_STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowDown: -1,
  ArrowRight: 1,
  ArrowUp: 1
}

const formatDate = (date: Date) => dayjs(date).format('MMM D, YYYY')

export function Slider() {
  useApplySliderLayout()

  const store = useRangeFlowStoreApi()
  const updateSelectedDate = useUpdateSelectedDate()

  const left = useRangeFlowStore(state => state.slider.left)
  const right = useRangeFlowStore(state => state.slider.right)
  const selected = useRangeFlowStore(state => state.selected_date)

  const groupRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<{ mode: DragMode; x: number; start: SliderValues } | null>(null)
  const [activeMode, setActiveMode] = useState<DragMode | null>(null)

  const startDrag = (mode: DragMode) => (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) {
      return
    }

    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { mode, x: event.clientX, start: store.getState().slider }
    setActiveMode(mode)
  }

  // Pointer capture retargets move/up events to the handle; they bubble here.
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current
    const width = groupRef.current?.clientWidth

    if (!drag || !width) {
      return
    }

    const { range, duration } = store.getState()
    const delta = ((event.clientX - drag.x) / width) * 100

    updateSelectedDate(
      nextSliderValues(drag.start, drag.mode, delta, getThumbBounds(range, duration))
    )
  }

  const endDrag = () => {
    dragRef.current = null
    setActiveMode(null)
  }

  const onKeyDown = (mode: DragMode) => (event: KeyboardEvent<HTMLElement>) => {
    const step = KEY_STEPS[event.key]

    // Leave modified arrows (browser/OS shortcuts) alone.
    if (!step || event.metaKey || event.ctrlKey || event.altKey) {
      return
    }

    event.preventDefault()

    const { range, duration, selected_date, update } = store.getState()
    const next = shiftSelection(selected_date, mode, step, range, duration)

    if (next) {
      update({ selected_date: next, slider: createSliderValues(range, next) })
    }
  }

  const handleProps = (mode: 'start' | 'end') => ({
    role: 'slider',
    tabIndex: 0,
    'aria-label': mode === 'start' ? 'Start date' : 'End date',
    'aria-orientation': 'horizontal' as const,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': Math.round(mode === 'start' ? left : 100 - right),
    'aria-valuetext': formatDate(mode === 'start' ? selected.from : selected.to),
    'data-separator': activeMode === mode ? 'active' : undefined,
    className: separatorClassName,
    onPointerDown: startDrag(mode),
    onKeyDown: onKeyDown(mode)
  })

  return (
    <div className={clsx('absolute top-[50%] left-0 z-1 -translate-y-[50%]', 'h-7 w-full')}>
      <div
        ref={groupRef}
        className="group flex h-full w-full overflow-hidden"
        onPointerCancel={endDrag}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
      >
        <div style={{ flex: `${left} 1 0px` }} />
        <div {...handleProps('start')} />
        <SliderThumb
          aria-valuenow={Math.round(left)}
          aria-valuetext={`${formatDate(selected.from)} – ${formatDate(selected.to)}`}
          onKeyDown={onKeyDown('move')}
          onPointerDown={event => {
            // Only the label is a drag handle (matches it inside slot content too).
            if ((event.target as Element).closest('[data-track-handle]')) {
              startDrag('move')(event)
            }
          }}
        />
        <div {...handleProps('end')} />
        <div style={{ flex: `${right} 1 0px` }} />
      </div>
    </div>
  )
}

const separatorClassName = clsx(
  'rangeflow-separator relative h-3/4 w-0.75 shrink-0 cursor-ew-resize touch-none self-center rounded-full transition-[background-color,opacity] duration-150',
  // Widen the hit area beyond the 3px visual bar; z-1 keeps it above the thumb's backdrop-blur layer.
  'z-1 before:absolute before:-inset-x-1.5 before:inset-y-0',
  'bg-(--rangeflow-separator) hover:bg-(--rangeflow-separator-active) focus:outline-none',
  'focus-visible:bg-(--rangeflow-separator-active) data-[separator=active]:bg-(--rangeflow-separator-active)',
  'opacity-0 group-has-[[data-track-handle-container]:hover]:opacity-100',
  'hover:opacity-100 focus-visible:opacity-100 data-[separator=active]:opacity-100'
)
