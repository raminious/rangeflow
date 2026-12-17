import clsx from 'clsx'
import type { KeyboardEventHandler, PointerEventHandler } from 'react'

import { useRangeFlowStore } from '../../../hooks/use-rangeflow-store'
import { SliderValue } from '../SliderValue'

interface Props {
  'aria-valuenow': number
  'aria-valuetext': string
  onPointerDown: PointerEventHandler<HTMLDivElement>
  onKeyDown: KeyboardEventHandler<HTMLDivElement>
}

export function SliderThumb(props: Props) {
  const size = useRangeFlowStore(state => state.slider.size)

  return (
    <div className="min-w-0 overflow-hidden" style={{ flex: `${size} 1 0px` }}>
      <div
        {...props}
        aria-label="Selected range"
        aria-orientation="horizontal"
        aria-valuemax={100}
        aria-valuemin={0}
        data-track-handle-container=""
        role="slider"
        tabIndex={0}
        className={clsx(
          'rangeflow-thumb flex items-center justify-center',
          'h-full rounded-sm border border-(--rangeflow-border-strong) inset-shadow-sm shadow-(color:--rangeflow-shadow-color)',
          'backdrop-blur-[2.5px]',
          'cursor-default touch-none select-none',
          // Inset: the wrapper clips anything drawn outside the thumb.
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--rangeflow-ring)'
        )}
      >
        <SliderValue />
      </div>
    </div>
  )
}
