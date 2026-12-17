import { SLIDER_THUMB_MIN_SIZE } from '../constants/slider'

// Slider layout is linear in days: each day takes `perDay` % of the track and the
// thumb adds a fixed `extra` % only when one day would be thinner than the minimum
// width. So thumb size = extra + days * perDay, left = daysBefore * perDay and
// right = daysAfter * perDay, which converts back to the exact same days.
export function getDayScale(daysInRange: number) {
  const extra =
    daysInRange > 1
      ? Math.max((SLIDER_THUMB_MIN_SIZE * daysInRange - 100) / (daysInRange - 1), 0)
      : 0

  return { extra, perDay: (100 - extra) / daysInRange }
}
