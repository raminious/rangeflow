import { DateLabelsTrack } from './DateLabelsTrack'
import { SliderTrack } from './SliderTrack'

export function DateSlider() {
  return (
    <div className="rangeflow-slider relative my-8 h-3 w-full px-2">
      <SliderTrack />
      <DateLabelsTrack />
    </div>
  )
}
