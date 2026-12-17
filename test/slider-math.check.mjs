// Self-check for the slider drag and keyboard math. Run from the package root: node test/slider-math.check.mjs
/* global process */
import assert from 'node:assert/strict'
const { createServer } = await import(process.cwd() + '/node_modules/vite/dist/node/index.js')
const server = await createServer({
  configFile: false,
  logLevel: 'silent',
  server: { middlewareMode: true },
  appType: 'custom'
})
const r = p => server.ssrLoadModule(process.cwd() + '/src/package/rangeflow/utils/' + p)
const { nextSliderValues: n } = await r('next-slider-values.ts')
const { shiftSelection } = await r('shift-selection.ts')
const s = { left: 20, size: 30, right: 50 },
  b = { min: 10, max: 60 }
const sum = v => Math.round((v.left + v.size + v.right) * 1e9) / 1e9
// move: clamps both ends, keeps size
assert.deepEqual(n(s, 'move', 10, b), { left: 30, size: 30, right: 40 })
assert.deepEqual(n(s, 'move', -99, b), { left: 0, size: 30, right: 70 })
assert.deepEqual(n(s, 'move', 99, b), { left: 70, size: 30, right: 0 })
// start: right edge pinned at 50, size within [10,60], left >= 0
assert.deepEqual(n(s, 'start', 25, b), { left: 40, size: 10, right: 50 })
assert.deepEqual(n(s, 'start', -99, b), { left: 0, size: 50, right: 50 })
assert.deepEqual(n({ left: 30, size: 20, right: 50 }, 'start', -99, b), {
  left: 0,
  size: 50,
  right: 50
})
assert.deepEqual(n({ left: 40, size: 20, right: 40 }, 'start', -99, { min: 10, max: 30 }), {
  left: 30,
  size: 30,
  right: 40
})
// end: left pinned, size within [min, max] and <= size+right
assert.deepEqual(n(s, 'end', 99, b), { left: 20, size: 60, right: 20 })
assert.deepEqual(n(s, 'end', -99, b), { left: 20, size: 10, right: 70 })
assert.deepEqual(n({ left: 70, size: 20, right: 10 }, 'end', 99, b), {
  left: 70,
  size: 30,
  right: 0
})
for (const m of ['move', 'start', 'end'])
  for (const d of [-50, -3, 0, 7, 80]) assert.equal(sum(n(s, m, d, b)), 100)
// keyboard day shifts (dates are local, Jan 2026)
const D = (y, m, d) => new Date(y, m - 1, d)
const range = { from: D(2026, 1, 1), to: D(2026, 1, 31) }
const sel = { from: D(2026, 1, 10), to: D(2026, 1, 14) }
const day = v => v && [v.from.getDate(), v.to.getDate()]
assert.deepEqual(day(shiftSelection(sel, 'move', 1, range)), [11, 15])
assert.deepEqual(day(shiftSelection(sel, 'start', -1, range)), [9, 14])
assert.deepEqual(day(shiftSelection(sel, 'end', 1, range)), [10, 15])
assert.equal(shiftSelection({ from: D(2026, 1, 1), to: D(2026, 1, 3) }, 'move', -1, range), null)
assert.equal(shiftSelection({ from: D(2026, 1, 29), to: D(2026, 1, 31) }, 'end', 1, range), null)
assert.equal(shiftSelection({ from: D(2026, 1, 5), to: D(2026, 1, 5) }, 'end', -1, range), null)
assert.equal(shiftSelection(sel, 'end', 1, range, { min: 1, max: 5 }), null)
assert.equal(shiftSelection(sel, 'start', 1, range, { min: 5, max: 9 }), null)
// dates -> slider -> dates must give back the same days, for short and long ranges
const { createSliderValues } = await r('create-slider-values.ts')
const { deriveSelectionFromLayout } = await r('derive-selection-from-layout.ts')
const plus = days => new Date(2026, 0, 1 + days) // calendar days, safe across DST
for (const rangeDays of [1, 2, 5, 14, 20, 31, 91, 183, 365]) {
  const window = { from: plus(0), to: plus(rangeDays - 1) }
  for (let days = 1; days <= Math.min(rangeDays, 12); days++) {
    for (const offset of [0, Math.floor((rangeDays - days) / 2), rangeDays - days]) {
      const picked = { from: plus(offset), to: plus(offset + days - 1) }
      const back = deriveSelectionFromLayout(createSliderValues(window, picked), window)
      const label = `${rangeDays}-day range, ${days} days at offset ${offset}`
      assert.equal(back.from.getTime(), picked.from.getTime(), label)
      assert.equal(back.to.getTime(), picked.to.getTime(), label)
    }
  }
}
await server.close()
console.log('all checks passed')
