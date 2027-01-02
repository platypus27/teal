import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'

// An app that uses cascade layers of its own, in either order of imports. The one condition is that the
// app declares the order before Teal's stylesheet: a layer is placed where it is first mentioned, so an app
// layer mentioned after Teal's ends up above it. The last test pins that, so the page that tells people to
// declare the order first cannot stop being true unnoticed.

const teal = readFileSync(join(import.meta.dirname, '../../../packages/teal/dist/styles.css'), 'utf8')
const button = '<button id="b" class="teal-focus-ring teal-u-px-4 teal-u-h-10">Save</button>'

// A reset that an app would write for buttons, and a class of its own for the same property Teal sets.
const reset = 'button { padding: 0; height: auto; }'
const appClass = '.app { padding-left: 13px; height: 33px; }'

const page_ = (sheets, extra = '') => `<!doctype html><html><head>${sheets.map((css) => `<style>${css}</style>`).join('')}</head><body>${button}${extra}</body></html>`
const read = (page) => page.locator('#b').evaluate((element) => {
  const style = getComputedStyle(element)
  return { padding: style.paddingLeft, height: style.height }
})

test.describe('a layered app', () => {
  test('keeps the layer order in the docs production build', async ({ page }) => {
    await page.goto('/')
    const layers = await page.evaluate(() => {
      const names = []
      for (const sheet of document.styleSheets) {
        for (const rule of sheet.cssRules) {
          if (rule instanceof CSSLayerBlockRule) names.push(rule.name)
          else if (rule instanceof CSSLayerStatementRule) names.push(...rule.nameList)
        }
      }
      return [...new Set(names)]
    })
    expect(layers).toEqual(['tw-base', 'teal-base', 'teal'])
  })

  test('resets in a lower layer lose, and the app class wins, with its sheet after Teal', async ({ page }) => {
    await page.setContent(page_(['@layer reset, teal-base, teal;', teal, `@layer reset { ${reset} } ${appClass}`]))
    expect(await read(page), 'Teal, not the reset').toEqual({ padding: '16px', height: '40px' })
    await page.locator('#b').evaluate((element) => element.classList.add('app'))
    expect(await read(page)).toEqual({ padding: '13px', height: '33px' })
  })

  test('resets in a lower layer lose, and the app class wins, with its sheet before Teal', async ({ page }) => {
    await page.setContent(page_(['@layer reset, teal-base, teal;', `@layer reset { ${reset} } ${appClass}`, teal]))
    expect(await read(page), 'Teal, not the reset').toEqual({ padding: '16px', height: '40px' })
    await page.locator('#b').evaluate((element) => element.classList.add('app'))
    expect(await read(page)).toEqual({ padding: '13px', height: '33px' })
  })

  test('Tailwind 4 layers: base below Teal, utilities above it', async ({ page }) => {
    const tailwind = `@layer base { ${reset} } @layer utilities { .app { padding-left: 13px; height: 33px; } }`
    await page.setContent(page_(['@layer theme, base, teal-base, teal, components, utilities;', teal, tailwind]))
    expect(await read(page), 'Teal, not the preflight').toEqual({ padding: '16px', height: '40px' })
    await page.locator('#b').evaluate((element) => element.classList.add('app'))
    expect(await read(page)).toEqual({ padding: '13px', height: '33px' })
  })

  test('unlayered resets beat Teal, which is why they move to a lower layer', async ({ page }) => {
    await page.setContent(page_([teal, reset]))
    expect((await read(page)).padding).toBe('0px')
  })

  test('without the order declared first, an app layer mentioned after Teal ends up above it', async ({ page }) => {
    await page.setContent(page_([teal, '@layer reset, teal-base, teal;', `@layer reset { ${reset} }`]))
    const { padding } = await read(page)
    expect(padding, 'the reset layer is above Teal because Teal named its layers first').toBe('0px')
  })
})
