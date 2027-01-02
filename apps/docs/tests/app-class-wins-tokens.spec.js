import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

// Teal's tokens are in the layer too, so an app's own token override wins wherever it is written, and that
// includes dark and the named palettes. Before the layer, html.dark and the palette selectors were more
// specific than a plain :root, so an app's :root override was silently ignored in dark. This pins the rule
// the migration page states: write the dark value under html.dark, or scope the light one.

// TEAL_STYLES points the test at another build of the stylesheet, to show it fails on the one without the layer.
const teal = readFileSync(process.env.TEAL_STYLES ?? join(import.meta.dirname, '../../../packages/teal/dist/styles.css'), 'utf8')

const page_ = (css) => `<!doctype html><html><head><style>${teal}</style><style>${css}</style></head><body></body></html>`
const token = (page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--teal-color-primary').trim())
const modes = [
  { name: 'light', attributes: {}, dark: false },
  { name: 'dark', attributes: {}, dark: true },
  { name: 'garden', attributes: { 'data-palette': 'garden' }, dark: false },
  { name: 'garden dark', attributes: { 'data-palette': 'garden' }, dark: true },
]

async function enter(page, mode) {
  await page.evaluate(({ attributes, dark }) => {
    const root = document.documentElement
    root.classList.toggle('dark', dark)
    for (const [name, value] of Object.entries(attributes)) root.setAttribute(name, value)
  }, { attributes: mode.attributes, dark: mode.dark })
}

test.describe('an app token override', () => {
  test('Teal draws a different primary in each of the four modes', async ({ page }) => {
    await page.setContent(page_(''))
    const seen = new Set()
    for (const mode of modes) {
      await enter(page, mode)
      seen.add(await token(page))
    }
    expect(seen.size, 'four modes, four values: the override test below would prove nothing otherwise').toBeGreaterThan(1)
  })

  for (const mode of modes) {
    test(`a plain :root override wins in ${mode.name}`, async ({ page }) => {
      await page.setContent(page_(':root { --teal-color-primary: rgb(1, 2, 3); }'))
      await enter(page, mode)
      expect(await token(page)).toBe('rgb(1, 2, 3)')
    })
  }

  test('an html.dark override wins in dark only, and :root:not(.dark) wins in light only', async ({ page }) => {
    await page.setContent(page_('html.dark { --teal-color-primary: rgb(4, 5, 6); } :root:not(.dark) { --teal-color-primary: rgb(7, 8, 9); }'))
    await enter(page, modes[0])
    expect(await token(page)).toBe('rgb(7, 8, 9)')
    await enter(page, modes[1])
    expect(await token(page)).toBe('rgb(4, 5, 6)')
  })
})
