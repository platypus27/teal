import assert from 'node:assert/strict'
import { colorTokens } from '../../packages/teal/token-source.mjs'
import { chartColors } from '../../packages/teal/dist/ChartContainer.js'
import { linear, oklab } from './colour.mjs'

// Machado, Oliveira and Fernandes (2009), published severity 1.0 matrices.
const matrices = {
  Normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  Protanopia: [
    [.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998],
  ],
  Deuteranopia: [
    [.367322, .860646, -.227968], [.280085, .672501, .047413], [-.011820, .042940, .968881],
  ],
  Tritanopia: [
    [1.255528, -.076749, -.178779], [-.078411, .930809, .147602], [.004733, .691367, .303900],
  ],
}
const status = { Info: 'secondary', Success: 'tertiary', Warning: 'warning', Danger: 'error', Stale: 'stale' }
const chart = Object.fromEntries(chartColors.map((css, i) => [
  ['Home', 'Photos', 'Yang', 'Trict', 'Twinkle'][i], css.match(/--teal-color-([a-z-]+)/)[1],
]))
assert.deepEqual(Object.values(chart), ['product-home', 'product-photos', 'product-yang', 'product-trict', 'product-twinkle'])

function nearest(group, theme, matrix, neighboursOnly = false) {
  const samples = Object.entries(group).map(([name, role]) => {
    const rgb = colorTokens[`teal-color-${role}`][theme].map((channel) => linear(channel / 255))
    const simulated = matrix.map((row) => Math.max(0, Math.min(1, row.reduce((sum, weight, i) => sum + weight * rgb[i], 0))))
    return { name, lab: oklab(simulated) }
  })
  const distances = samples.flatMap(({ name, lab }, i) =>
    samples.slice(i + 1).flatMap((other, offset) => {
      const adjacent = offset === 0 || (i === 0 && other === samples.at(-1))
      if (neighboursOnly && !adjacent) return []
      return [{
        pair: `${name} / ${other.name}`,
        difference: 100 * Math.hypot(...lab.map((channel, j) => channel - other.lab[j])),
      }]
    }))
  return distances.sort((a, b) => a.difference - b.difference)[0]
}

const display = ({ difference, pair }) => `${difference.toFixed(2)} (${pair})`
console.log('| Theme | Simulation | Closest statuses | Closest chart series | Closest neighbouring chart series |')
console.log('| --- | --- | --- | --- | --- |')
for (const theme of ['light', 'dark']) {
  for (const [vision, matrix] of Object.entries(matrices)) {
    const minima = [nearest(status, theme, matrix), nearest(chart, theme, matrix), nearest(chart, theme, matrix, true)]
    assert.ok(minima.every(({ difference }) => difference > 0), `${theme} ${vision}: exact colour collision`)
    console.log(`| ${theme} | ${vision} | ${minima.map(display).join(' | ')} |`)
  }
}
