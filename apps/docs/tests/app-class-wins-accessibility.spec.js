import { expect, test } from '@playwright/test'

// Teal's layer makes an app's class win over Teal's own, with two deliberate exceptions: the
// forced-colors and reduced-motion rules that carry !important, which are the user's settings and not
// the app's. They sit outside the layer, so an app's class (not important) cannot beat them; inside
// it, a layered !important would beat an app's own !important as well, which is not the promise.
// A disabled button under forced colors is not one of them: it is important to nobody, and an app
// class may change it.

async function open(page, name, media) {
  await page.emulateMedia(media)
  await page.goto(`/cascade-fixtures?c=${name}`)
  await page.waitForFunction(() => window.__cascade?.ready)
  await expect(page.locator('.tc-mark').first()).toBeAttached()
}

/** What a system colour computes to in the current mode, which the test cannot know in advance. */
function systemColours(page, declarations) {
  return page.evaluate((entries) => {
    const probe = document.createElement('div')
    document.body.append(probe)
    const out = {}
    for (const [key, [property, value]] of Object.entries(entries)) {
      probe.style.cssText = `${property}: ${value}`
      out[key] = getComputedStyle(probe).getPropertyValue(property)
    }
    probe.remove()
    return out
  }, declarations)
}

const appSheet = '.tc-mark, .teal-switch-thumb, .teal-fill, .teal-progress-spin { background-color: rgb(1, 2, 3); color: rgb(4, 5, 6); border-color: rgb(7, 8, 9); }'

test.describe('accessibility rules stay important', () => {
  test.beforeEach(({ browserName, isMobile }) => {
    test.skip(browserName !== 'chromium' || isMobile, 'Chromium desktop only')
  })

  test('forced colors: a disabled button takes system colours, and an app class can still take it back', async ({ page }) => {
    await open(page, 'Button', { forcedColors: 'active' })
    const disabled = page.locator('button.tc-mark:disabled', { hasText: 'Disabled' })
    const system = await systemColours(page, { background: ['background-color', 'Canvas'], border: ['border-top-color', 'GrayText'], ink: ['color', 'GrayText'] })
    const read = () => disabled.evaluate((element) => {
      const style = getComputedStyle(element)
      return { background: style.backgroundColor, border: style.borderTopColor, ink: style.color, adjust: style.forcedColorAdjust }
    })
    expect(await read(), 'the system colours, with no app sheet').toEqual({ ...system, adjust: 'none' })

    // Chromium paints a native disabled button in system colours whatever the author says, so the colours
    // cannot show that the rule is beatable. forced-color-adjust is in the same rule and is not painted over:
    // an app class that wins the cascade changes it, and a rule with !important would not let it.
    await page.addStyleTag({ content: '.tc-mark { forced-color-adjust: auto; }' })
    expect((await read()).adjust, 'an app class wins over the forced-colors rule for a disabled button').toBe('auto')
  })

  test('forced colors: a switch keeps its system colours whatever the app declares', async ({ page }) => {
    await open(page, 'Switch', { forcedColors: 'active' })
    await page.addStyleTag({ content: appSheet })
    const system = await systemColours(page, {
      off: ['background-color', 'Canvas'], on: ['background-color', 'Highlight'], thumb: ['background-color', 'CanvasText'], thumbOn: ['background-color', 'HighlightText'],
    })
    const colours = await page.evaluate(() => {
      const root = (state) => document.querySelector(`button[role="switch"][data-state="${state}"]:not(:disabled)`)
      const thumb = (element) => getComputedStyle(element.querySelector('.teal-switch-thumb')).backgroundColor
      const off = root('unchecked')
      const on = root('checked')
      return { off: getComputedStyle(off).backgroundColor, on: getComputedStyle(on).backgroundColor, thumb: thumb(off), thumbOn: thumb(on) }
    })
    expect(colours).toEqual(system)
  })

  test('forced colors: a fill that carries data stays visible whatever the app declares', async ({ page }) => {
    await open(page, 'Separator', { forcedColors: 'active' })
    await page.addStyleTag({ content: appSheet })
    const { ink } = await systemColours(page, { ink: ['background-color', 'CanvasText'] })
    const fills = await page.locator('.teal-fill').evaluateAll((elements) => elements.map((element) => getComputedStyle(element).backgroundColor))
    expect(fills.length).toBeGreaterThan(0)
    expect(fills).toEqual(fills.map(() => ink))
  })

  test('reduced motion: an app animation or transition cannot restore what the user turned off', async ({ page }) => {
    await open(page, 'Progress', { reducedMotion: 'reduce' })
    await page.addStyleTag({ content: '@keyframes tc-spin { to { transform: rotate(1turn) } } .teal-progress-spin, .teal-progress-dash, .teal-switch-thumb { animation: tc-spin 1s linear infinite; transition: all 5s; }' })
    const names = await page.locator('.teal-progress-spin').evaluateAll((elements) => elements.map((element) => getComputedStyle(element).animationName))
    expect(names.length).toBeGreaterThan(0)
    expect(names).toEqual(names.map(() => 'none'))

    await open(page, 'Switch', { reducedMotion: 'reduce' })
    await page.addStyleTag({ content: '.teal-switch-thumb { transition: all 5s; animation: tc-spin 1s linear infinite; }' })
    const thumb = await page.locator('.teal-switch-thumb').first().evaluate((element) => {
      const style = getComputedStyle(element)
      return { animation: style.animationName, duration: style.transitionDuration }
    })
    expect(thumb).toEqual({ animation: 'none', duration: '0s' })
  })

  test('reduced motion is a control: without it the app animation applies', async ({ page }) => {
    await open(page, 'Progress', { reducedMotion: 'no-preference' })
    await page.addStyleTag({ content: '@keyframes tc-spin { to { transform: rotate(1turn) } } .teal-progress-spin { animation: tc-spin 1s linear infinite; }' })
    expect(await page.locator('.teal-progress-spin').first().evaluate((element) => getComputedStyle(element).animationName)).toBe('tc-spin')
  })
})
