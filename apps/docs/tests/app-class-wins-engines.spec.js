import { expect, test } from '@playwright/test'
import { inlineStyle } from './support/app-class-wins-exemptions.js'
import { collectLosses, judge, openFixture } from './support/cascade-run.js'

// The cascade layer is a browser feature, so the promise is checked in each engine the docs suite runs
// (Chromium, Firefox and WebKit), not only in the one that app-class-wins.spec.js goes through in full.
// Ten exports that differ in kind: actions, fields, a surface, choices, navigation and an overlay.
// Hover and focus are the real thing here, a pointer and a key press, since only Chromium can force them.

const components = ['Button', 'IconButton', 'Input', 'Card', 'Badge', 'Alert', 'Checkbox', 'Switch', 'Tabs', 'Dialog']

const states = [{ label: 'rest' }, { label: 'hover' }, { label: 'focus-visible' }]
const focusable = '.tc-mark:is(button, input, textarea, select, a[href], [tabindex], [role="tab"], [role="switch"], [role="checkbox"])'

test.describe('an app class wins in every engine', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'The widths of both contexts are set by the test')
  })

  for (const name of components) {
    test(name, async ({ page }) => {
      expect(await openFixture(page, name)).toBe('fixture')
      const hasFocusable = (await page.locator(focusable).count()) > 0
      const found = await collectLosses(page, {
        states,
        applyState: async (state) => {
          if (state.label === 'hover') await page.locator('.tc-mark').first().hover()
          if (state.label === 'focus-visible') {
            // A key press first, so the browser treats the focus as keyboard focus and matches :focus-visible.
            await page.keyboard.press('Shift')
            const target = page.locator(focusable).first()
            if (await target.count()) await target.focus()
          }
        },
        clearState: async () => {
          await page.mouse.move(0, 0)
          await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())
        },
      })
      // The test is real only if the pointer and the key were where it says: the state held in every case it measured.
      const cases = [...found.heldStates]
      expect(cases.length).toBeGreaterThan(0)
      for (const [label, held] of cases) {
        if (label.includes(', hover, ')) expect(held.hover, `the pointer was over the element (${label})`).toBe(true)
        if (label.includes(', focus-visible, ') && hasFocusable) expect(held.focusVisible, `the key focus was on the element (${label})`).toBe(true)
      }
      const { failures, unused } = judge(found, inlineStyle[name] ?? [])
      expect(failures, `an app class on ${name} lost to Teal`).toEqual([])
      // An exemption that matches nothing is not an error here: an engine may refuse a value the sentinel uses
      // (WebKit takes no `pointer-events: fill` on a dialog), and the list is kept honest by app-class-wins.spec.js.
      void unused
    })
  }
})
