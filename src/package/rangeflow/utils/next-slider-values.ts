import type { SliderValues } from '../context/root'
import { clamp } from './clamp'

export type DragMode = 'move' | 'start' | 'end'

// Computes slider values from the drag-start snapshot and the total pointer
// delta (in % of the track). `move` keeps the size, `start` pins the right edge
// and `end` pins the left edge, so hitting a bound never shifts the thumb.
export function nextSliderValues(
  { left, size, right }: SliderValues,
  mode: DragMode,
  delta: number,
  bounds: { min: number; max: number }
): SliderValues {
  if (mode === 'move') {
    const nextLeft = clamp(left + delta, 0, left + right)
    return { left: nextLeft, size, right: left + right - nextLeft }
  }

  if (mode === 'start') {
    const end = left + size
    const nextLeft = clamp(
      left + delta,
      Math.max(end - bounds.max, 0),
      Math.max(end - bounds.min, 0)
    )
    return { left: nextLeft, size: end - nextLeft, right }
  }

  const nextSize = clamp(size + delta, bounds.min, Math.min(bounds.max, size + right))
  return { left, size: nextSize, right: right + size - nextSize }
}
