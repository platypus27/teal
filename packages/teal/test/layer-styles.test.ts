import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const source = join(import.meta.dirname, '../src')
const components = readdirSync(source).filter((name) => name.endsWith('.tsx'))

/** Looks a component must not bring by itself, because the shared layer owns them (ADR-0015). */
const ownLooks: [string, RegExp][] = [
  ['its own blur', /backdrop-(blur|filter)/],
  ['its own scrim or see-through surface', /teal-u-bg-(black|white|surface|surface-container|background)\/\d/],
]

describe('the shared layer owns blur, scrims and see-through surfaces', () => {
  it.each(ownLooks)('no component brings %s', (_what, pattern) => {
    expect(components.filter((name) => pattern.test(readFileSync(join(source, name), 'utf8')))).toEqual([])
  })
})
