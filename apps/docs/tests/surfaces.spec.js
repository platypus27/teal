import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'

// The surface rules (ADR-0015) in a real browser: text on glass keeps WCAG AA
// contrast in the pixels that are actually painted, glass turns solid when it
// must, and headers and labels line up with what they describe.

const STILL = '*, *::before, *::after { transition: none !important; animation: none !important; }'
// Hides glyphs but not the surfaces under them, so a screenshot holds backdrops only.
const backdropOnly = (scope) => `${scope}, ${scope} * { -webkit-text-fill-color: transparent !important; text-decoration: none !important; } ${scope} .teal-chart text { fill: transparent !important; } ${scope} svg:not(.teal-chart), ${scope} span[aria-hidden="true"]:empty { visibility: hidden !important; }`

async function openScene(page, query) {
  await page.goto(`/surface-scenes?${query}`)
  await page.locator('h1').first().waitFor({ state: 'attached' })
  await page.addStyleTag({ content: STILL })
  await page.evaluate(() => document.fonts.ready)
}

/** Whether a screenshot of this browser holds backdrop filters. Headless Firefox and WebKit can leave them out. */
async function paintsBackdropFilter(page) {
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<div id="probe" style="position:fixed;inset:0 auto auto 0;z-index:9999;width:20px;height:20px;background:#fff"><div style="width:20px;height:20px;backdrop-filter:invert(1);-webkit-backdrop-filter:invert(1)"></div></div>'))
  const [{ contrast }] = await worstContrast(page, [{ colour: [255, 255, 255], left: 5, top: 5, width: 5, height: 5 }])
  await page.evaluate(() => document.getElementById('probe').remove())
  return contrast > 20
}

/** Measure real glass where the browser paints it, and its solid fallback elsewhere. */
async function openGlassScene(page, query, browserName) {
  await openScene(page, query)
  const painted = await paintsBackdropFilter(page)
  if (browserName === 'chromium') expect(painted, 'Chromium must measure real glass').toBe(true)
  if (!painted) await page.evaluate(() => document.documentElement.setAttribute('data-teal-glass', 'off'))
  return painted
}

/** Every visible label and icon on glass, with its colour, role and box. */
function glassInk(page, scope) {
  return page.evaluate((scope) => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgb = (colour) => {
      canvas.clearRect(0, 0, 1, 1)
      canvas.fillStyle = colour
      canvas.fillRect(0, 0, 1, 1)
      return Array.from(canvas.getImageData(0, 0, 1, 1).data.slice(0, 3))
    }
    const root = getComputedStyle(document.documentElement)
    const token = (name) => rgb(root.getPropertyValue(`--teal-color-${name}`)).join()
    const status = ['error', 'warning', 'tertiary'].map(token)
    const ink = token('on-surface')
    return Array.from(document.querySelectorAll(`${scope}, ${scope} *`)).flatMap((element) => {
      const icon = element.matches('svg:not(.teal-chart)')
      const drawn = element.matches('.teal-chart text')
      const texts = Array.from(element.childNodes).filter((node) => node.nodeType === Node.TEXT_NODE && node.data.trim())
      if ((!icon && !texts.length) || element.closest(':disabled, [aria-disabled="true"], [data-disabled]')) return []
      const range = document.createRange()
      if (!icon) {
        range.setStartBefore(texts[0])
        range.setEndAfter(texts.at(-1))
      }
      const box = (icon ? element : range).getBoundingClientRect()
      // Only what shows: inside the window and inside every box that scrolls or clips.
      const clip = { left: Math.max(0, box.left), top: Math.max(0, box.top), right: Math.min(innerWidth, box.right), bottom: Math.min(innerHeight, box.bottom) }
      for (let node = icon ? element.parentElement : element; node; node = node.parentElement) {
        if (getComputedStyle(node).overflow === 'visible') continue
        const edge = node.getBoundingClientRect()
        clip.left = Math.max(clip.left, edge.left)
        clip.top = Math.max(clip.top, edge.top)
        clip.right = Math.min(clip.right, edge.right)
        clip.bottom = Math.min(clip.bottom, edge.bottom)
      }
      const left = Math.ceil(clip.left)
      const top = Math.ceil(clip.top)
      const width = Math.floor(clip.right) - left
      const height = Math.floor(clip.bottom) - top
      if (width < 2 || height < 2 || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return []
      const colour = rgb(getComputedStyle(element)[drawn ? 'fill' : 'color'])
      const own = element.closest('.teal-tint, button:not([role="menuitem"])')
      const kind = icon ? 'icon' : status.includes(colour.join()) ? 'status' : colour.join() === ink ? 'ink' : 'text'
      return [{ label: element.textContent.trim() || element.getAttribute('class'), kind, bare: !own, drawn, colour, left, top, width, height }]
    })
  }, scope)
}

/** Lowest contrast between each ink colour and any pixel painted behind it. */
async function worstContrast(page, inks) {
  const shot = (await page.screenshot({ scale: 'css' })).toString('base64')
  return page.evaluate(async ({ inks, shot }) => {
    const image = new Image()
    image.src = `data:image/png;base64,${shot}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.drawImage(image, 0, 0)
    const linear = (channel) => (channel / 255 <= 0.04045 ? channel / 255 / 12.92 : ((channel / 255 + 0.055) / 1.055) ** 2.4)
    const luminance = (r, g, b) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
    return inks.map(({ colour, drawn, left, top, width, height, label, kind }) => {
      const ink = luminance(...colour)
      const { data } = context.getImageData(left, top, width, height)
      const contrasts = []
      for (let i = 0; i < data.length; i += 4) {
        const under = luminance(data[i], data[i + 1], data[i + 2])
        contrasts.push((Math.max(ink, under) + 0.05) / (Math.min(ink, under) + 0.05))
      }
      // The box of a label in a chart may touch the mark beside it, so its worst tenth does not count.
      const contrast = contrasts.sort((a, b) => a - b)[drawn ? Math.floor(contrasts.length / 10) : 0] ?? 21
      return { label, kind, contrast: Number(contrast.toFixed(2)) }
    })
  }, { inks, shot })
}

const floor = { ink: 4.5, text: 4.5, status: 4.5, icon: 3 }

/** Mean painted colour of a spot on the page. */
async function paintedColour(page, clip) {
  const shot = (await page.screenshot({ scale: 'css', clip })).toString('base64')
  return page.evaluate(async (shot) => {
    const image = new Image()
    image.src = `data:image/png;base64,${shot}`
    await image.decode()
    const context = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')
    context.drawImage(image, 0, 0, 1, 1)
    return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3))
  }, shot)
}

/** CIELAB lightness of 8px spots down a column of the page. */
async function paintedColumn(page, { x, y, height }) {
  const shot = (await page.screenshot({ scale: 'css', clip: { x, y, width: 8, height } })).toString('base64')
  const colours = await page.evaluate(async (shot) => {
    const image = new Image()
    image.src = `data:image/png;base64,${shot}`
    await image.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width: 8, height: image.height })
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.drawImage(image, 0, 0)
    return Array.from({ length: Math.floor(image.height / 8) }, (_, row) => {
      const { data } = context.getImageData(0, row * 8, 8, 8)
      return [0, 1, 2].map((channel) => { let sum = 0; for (let i = channel; i < data.length; i += 4) sum += data[i]; return sum / 64 })
    })
  }, shot)
  return colours.map(lightnessOf)
}

/** The greeting panel, read in its empty bottom padding. */
async function panelColour(page) {
  const box = await page.locator('.teal-glass:visible').filter({ has: page.locator('h1') }).boundingBox()
  return paintedColour(page, { x: box.x + 24, y: box.y + box.height - 16, width: box.width - 48, height: 10 })
}

/** CIELAB a* and b* (D65). A neutral colour has both near zero; b* above zero is yellow, below zero is blue. */
function hueOf([r, g, b]) {
  const [R, G, B] = [r, g, b].map((channel) => (channel / 255 <= 0.04045 ? channel / 255 / 12.92 : ((channel / 255 + 0.055) / 1.055) ** 2.4))
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116)
  const y = f(0.2126729 * R + 0.7151522 * G + 0.072175 * B)
  return {
    a: 500 * (f((0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047) - y),
    b: 200 * (y - f((0.0193339 * R + 0.119192 * G + 0.9503041 * B) / 1.08883)),
  }
}

/** CIELAB lightness, 0 to 100. */
function lightnessOf(colour) {
  const [r, g, b] = colour.map((channel) => (channel / 255 <= 0.04045 ? channel / 255 / 12.92 : ((channel / 255 + 0.055) / 1.055) ** 2.4))
  const y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b
  return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y
}

function expectNeutral(colour, where) {
  const { a, b } = hueOf(colour)
  expect(b, `b* ${where}, too blue below, too yellow above`).toBeGreaterThan(-2)
  expect(b, `b* ${where}, too blue below, too yellow above`).toBeLessThan(1.5)
  expect(Math.abs(a), `a* ${where}`).toBeLessThan(2)
}

async function expectReadable(page, scope, { where, least = 3, limits = floor }) {
  const inks = await glassInk(page, scope)
  expect(inks.length, `labels on glass, ${where}`).toBeGreaterThanOrEqual(least)
  const style = await page.addStyleTag({ content: backdropOnly(scope) })
  const failures = (await worstContrast(page, inks)).filter(({ kind, contrast }) => contrast < limits[kind])
  await style.evaluate((node) => node.remove())
  expect(failures, `contrast below AA, ${where}`).toEqual([])
}

const filterOf = (locator) => locator.evaluate((element) => {
  const style = getComputedStyle(element)
  return style.backdropFilter || style.webkitBackdropFilter || 'none'
})

const alphaOf = (locator) => locator.evaluate((element) => {
  const canvas = document.createElement('canvas').getContext('2d')
  canvas.fillStyle = getComputedStyle(element).backgroundColor
  canvas.fillRect(0, 0, 1, 1)
  return canvas.getImageData(0, 0, 1, 1).data[3]
})

async function expectSolid(locator) {
  await expect(locator).toBeVisible()
  expect(await filterOf(locator)).toBe('none')
  expect(await alphaOf(locator)).toBe(255)
}

/** Opens the control of a layer scene the way a person would. */
const press = (role) => (page) => page.locator('#layer').getByRole(role).last().click()
const opened = async () => {}

/** Every floating layer, with how to open it. The scenes live in src/pages/SurfaceLayers.jsx. */
const floating = {
  menu: press('button'),
  'split-button': press('button'),
  menubar: press('menuitem'),
  'account-menu': press('button'),
  'app-switcher': press('button'),
  'navigation-menu': press('button'),
  popover: press('button'),
  'hover-card': (page) => page.locator('#layer').getByRole('button').focus(),
  popconfirm: press('button'),
  'share-button': press('button'),
  'color-picker': press('button'),
  select: press('combobox'),
  combobox: press('combobox'),
  'combobox-empty': press('combobox'),
  'combobox-multiple': (page) => page.locator('#layer').getByRole('combobox').press('Enter'),
  'timezone-select': press('combobox'),
  'tree-select': press('combobox'),
  'tree-select-columns': press('combobox'),
  'date-picker': press('textbox'),
  'date-range': press('textbox'),
  'date-month': press('textbox'),
  'phone-input': press('combobox'),
  'mention-input': async (page) => {
    await page.getByRole('textbox').pressSequentially('@')
    await expect(page.getByRole('listbox')).toBeVisible()
  },
  command: opened,
  tour: opened,
  // Bars and floating tools
  'bottom-nav': opened,
  dock: opened,
  'floating-toolbar': opened,
  'floating-panel': opened,
  'action-bar': opened,
  'sticky-header': (page) => page.locator('[data-scroller]').evaluate((scroller) => { scroller.scrollTop = 95 }),
  // Modal layers and banners
  drawer: opened,
  'bottom-sheet': opened,
  'alert-dialog': opened,
  'prompt-dialog': opened,
  'action-sheet': opened,
  lightbox: opened,
  'notification-center': press('button'),
  'notification-center-empty': press('button'),
  'cookie-consent': opened,
  'blocking-overlay': opened,
}
/** Layers made of two glass groups. The rest are one. */
const pairs = ['action-sheet', 'lightbox']

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} layers`, () => {
    test.use({ colorScheme: theme, reducedMotion: 'reduce' })
    for (const [layer, open] of Object.entries(floating)) {
      test(`${layer} is glass and readable over art`, async ({ page, browserName }) => {
        await openGlassScene(page, `scene=layer&layer=${layer}`, browserName)
        await open(page)
        // The colour picker holds swatches and a solid field, so it has no text on glass.
        const least = layer === 'color-picker' ? 0 : 1
        // A dock's hidden labels are solid layers inside the glass.
        const glass = page.locator('.teal-glass:not(.teal-glass .teal-glass):visible')
        await expect(glass).toHaveCount(pairs.includes(layer) ? 2 : 1)
        if (browserName === 'chromium') expect(await filterOf(glass.first())).toContain('blur')
        await expectReadable(page, '.teal-glass', { where: 'voxel art', least })
        const art = page.locator('[data-scene-art]')
        for (const paint of ['#000', '#fff']) {
          await art.evaluate((element, paint) => { element.replaceChildren(); element.style.background = paint }, paint)
          await expectReadable(page, '.teal-glass', { where: paint, least, limits: { ...floor, text: 3 } })
        }
      })
    }
  })

  test.describe(`${theme} glass`, () => {
    test.use({ colorScheme: theme, reducedMotion: 'reduce' })

    test('text is readable over voxel art and over pure black and white', async ({ page, browserName }) => {
      await openGlassScene(page, 'scene=art', browserName)
      const rail = page.getByRole('link', { name: 'Photos' })
      if (await rail.isVisible()) {
        await rail.focus()
        await expect(page.getByRole('tooltip')).toBeAttached()
      }
      // Red text without an icon, as in a field error.
      await page.locator('.teal-glass h1').evaluate((heading) => heading.insertAdjacentHTML('afterend', '<p class="teal-u-text-error">Enter a name</p>'))
      await expectReadable(page, '.teal-glass', { where: 'voxel art' })
      const art = page.locator('[data-scene-art]')
      await art.evaluate((element) => element.replaceChildren())
      // Home's darkest blurred patch by day. Everything on glass still meets AA over it.
      if (theme === 'light') {
        await art.evaluate((element) => { element.style.background = 'rgb(32 32 32)' })
        await expectReadable(page, '.teal-glass', { where: 'the darkest day art' })
      }
      for (const paint of ['#000', '#fff']) {
        await art.evaluate((element, paint) => { element.style.background = paint }, paint)
        // No real scene is this extreme. Main text still meets AA; muted text keeps 3:1.
        await expectReadable(page, '.teal-glass', { where: paint, limits: { ...floor, text: 3 } })
      }
    })

    test('the strong outline of controls on glass stands out from the glass', async ({ page, browserName }) => {
      for (const [scene, open] of [['scene=art', opened], ['scene=layer&layer=popover', floating.popover], ['scene=layer&layer=dialog', opened], ['scene=layer&layer=cookie-consent', opened]]) {
        await openGlassScene(page, scene, browserName)
        await open(page)
        const glass = page.locator('.teal-glass:not(.teal-glass .teal-glass):visible')
        // The scene has no field on clear glass, so add one with the classes of Input.
        if (scene === 'scene=art') await glass.filter({ has: page.locator('h1') }).evaluate((panel) => panel.insertAdjacentHTML('beforeend', '<input class="teal-u-border teal-u-border-solid teal-u-border-strong" style="display:block;width:120px;height:12px">'))
        const outlines = await glass.locator('.teal-u-border-strong:enabled:not([aria-invalid="true"])').evaluateAll((controls) => {
          const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
          return controls.map((control) => {
            canvas.fillStyle = getComputedStyle(control).borderTopColor
            canvas.fillRect(0, 0, 1, 1)
            const box = control.getBoundingClientRect()
            return { label: control.textContent || control.tagName, colour: Array.from(canvas.getImageData(0, 0, 1, 1).data.slice(0, 3)), left: box.left, top: box.top, width: box.width, height: box.height }
          })
        })
        expect(outlines.length, `controls in ${scene}`).toBeGreaterThan(0)
        await page.addStyleTag({ content: '.teal-glass * { visibility: hidden !important; }' })
        const art = page.locator('[data-scene-art]')
        for (const paint of ['voxel art', '#000', '#fff']) {
          if (paint !== 'voxel art') await art.evaluate((element, paint) => { element.replaceChildren(); element.style.background = paint }, paint)
          expect((await worstContrast(page, outlines)).filter(({ contrast }) => contrast < 3), `${scene} over ${paint}`).toEqual([])
        }
      }
    })

    test('status colour never sits bare on clear glass', async ({ page }) => {
      await openScene(page, 'scene=art')
      const bare = (await glassInk(page, '.teal-glass:not(.teal-glass-thick)')).filter(({ kind, bare }) => kind === 'status' && bare)
      expect(bare).toEqual([])
    })

    test('glass shows what is behind it, and stays neutral by day', async ({ page, browserName }) => {
      const painted = await openGlassScene(page, 'scene=art', browserName)
      const art = page.locator('[data-scene-art]')
      const over = async (paint) => {
        await art.evaluate((element, paint) => { element.replaceChildren(); element.style.background = paint }, paint)
        return panelColour(page)
      }
      const [dim, bright] = [await over('rgb(48 48 48)'), await over('rgb(144 144 144)')]
      const share = (bright[1] - dim[1]) / 96
      if (painted) expect(share, 'share of the backdrop that comes through').toBeGreaterThan(0.28)
      else expect(share, 'the solid fallback hides the backdrop').toBe(0)
      if (theme === 'dark') return
      // The ground and the pale sky of Home's day scene.
      expectNeutral(await over('rgb(165 138 84)'), 'over sand')
      expectNeutral(await over('rgb(176 146 84)'), 'over the strongest sand')
      expectNeutral(await over('rgb(233 223 186)'), 'over haze')
      await openGlassScene(page, 'scene=dashboard', browserName)
      expectNeutral(await paintedColour(page, { x: 180, y: 4, width: 40, height: 8 }), 'on the app bar')
    })

    test('glass is matte: an even edge, no gradient, no lit rim', async ({ page }) => {
      await openScene(page, 'scene=art')
      const looks = await page.locator('.teal-glass:visible').evaluateAll((layers) => layers.map((layer) => {
        const style = getComputedStyle(layer)
        return { image: style.backgroundImage, inset: style.boxShadow.includes('inset'), edges: new Set([style.borderTopColor, style.borderRightColor, style.borderBottomColor]).size }
      }))
      for (const look of looks) expect(look).toEqual({ image: 'none', inset: false, edges: 1 })
      const glow = await page.getByRole('button', { name: 'Run again' }).evaluate((button) => getComputedStyle(button).getPropertyValue('--teal-action-glow').trim())
      expect(glow).toBe(theme === 'dark' ? '0%' : '50%')
    })

    test('bars stay readable while content scrolls under them', async ({ page, browserName }) => {
      await openGlassScene(page, 'scene=dashboard', browserName)
      await page.addStyleTag({ content: 'main { padding-bottom: 60rem !important; }' })
      for (const y of [0, 90, 180, 270, 360]) {
        await page.evaluate((y) => window.scrollTo(0, y), y)
        await expectReadable(page, 'header.teal-glass', { where: `scrolled ${y}px` })
      }
    })

    test('an open menu and an open dialog are readable over content', async ({ page, browserName }) => {
      await openGlassScene(page, 'scene=form', browserName)
      await page.getByRole('button', { name: 'Rule actions' }).click()
      await expect(page.getByRole('menu')).toBeVisible()
      await expectReadable(page, '[role="menu"]', { where: 'menu' })
      await openGlassScene(page, 'scene=dialog', browserName)
      await expect(page.getByRole('dialog')).toBeVisible()
      await expectReadable(page, '[role="dialog"]', { where: 'dialog' })
      const placeholder = await page.getByRole('dialog').getByRole('textbox').evaluate((field) => getComputedStyle(field, '::placeholder').opacity)
      expect(Number(placeholder), 'a placeholder must not look typed').toBeLessThan(1)
    })

    test('both tones of the focus ring stand apart, so it shows on any backdrop', async ({ page }) => {
      await openScene(page, 'scene=art')
      const contrast = await page.evaluate(() => {
        const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
        const probe = document.body.appendChild(document.createElement('i'))
        const luminance = (token) => {
          probe.style.color = `var(${token})`
          canvas.fillStyle = getComputedStyle(probe).color
          canvas.fillRect(0, 0, 1, 1)
          const [r, g, b] = Array.from(canvas.getImageData(0, 0, 1, 1).data, (value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4))
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const [a, b] = [luminance('--teal-focus-gap'), luminance('--teal-color-primary')]
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      })
      // The gap always touches the ring, so 3:1 between the two holds anywhere.
      expect(contrast).toBeGreaterThanOrEqual(3)
    })
  })
}

test('by day a dialog is as white as a menu, although it sits on the scrim', async ({ page, browserName }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  // The page, and the haze, sand and shade of Home's day scene.
  const paints = ['rgb(237 244 245)', 'rgb(233 223 186)', 'rgb(165 138 84)', 'rgb(70 80 60)']
  const over = async (layer, open, role) => {
    const painted = await openGlassScene(page, `scene=layer&layer=${layer}`, browserName)
    await open(page)
    const box = await page.getByRole(role).boundingBox()
    const colours = []
    for (const paint of paints) {
      await page.locator('[data-scene-art]').evaluate((element, paint) => { element.replaceChildren(); element.style.background = paint }, paint)
      colours.push(await paintedColour(page, { x: box.x + 5, y: box.y + box.height / 2, width: 3, height: 10 }))
    }
    return { painted, colours }
  }
  const menu = await over('menu', press('button'), 'menu')
  for (const [layer, role] of [['dialog', 'dialog'], ['drawer', 'dialog'], ['alert-dialog', 'alertdialog'], ['prompt-dialog', 'dialog']]) {
    const modal = await over(layer, opened, role)
    for (const [index, paint] of paints.entries()) {
      const difference = lightnessOf(modal.colours[index]) - lightnessOf(menu.colours[index])
      expect(Math.abs(difference), `${layer} against a menu, over ${paint}`).toBeLessThan(3)
      const { b } = hueOf(modal.colours[index])
      expect(Math.abs(b), `b* of ${layer} over ${paint}`).toBeLessThan(1.5)
    }
    // Still glass: shade behind it shows.
    if (modal.painted) expect(lightnessOf(modal.colours[0]) - lightnessOf(modal.colours[3])).toBeGreaterThan(8)
  }
})

test('by day a layer stands out from a pale or white page', async ({ page, browserName }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
  for (const layer of ['menu', 'popover', 'floating-panel', 'dialog']) {
    await openGlassScene(page, `scene=layer&layer=${layer}`, browserName)
    await (floating[layer] ?? opened)(page)
    const box = await page.locator('.teal-glass-thick').last().boundingBox()
    for (const paint of ['rgb(237 244 245)', '#fff']) {
      await page.locator('[data-scene-art]').evaluate((element, paint) => { element.replaceChildren(); element.style.background = paint }, paint)
      const strip = (y, height) => paintedColour(page, { x: Math.round(box.x + box.width / 2), y: Math.round(y), width: 40, height })
      const [inside, outside] = [await strip(box.y + box.height - 6, 3), await strip(box.y + box.height + 1, 2)]
      expect(lightnessOf(inside), `${layer} is white over ${paint}`).toBeGreaterThan(97)
      expect(lightnessOf(inside) - lightnessOf(outside), `shade under the edge of ${layer} over ${paint}`).toBeGreaterThan(8)
    }
  }
})

test('glass blurs by default, but never inside glass or behind the dialog scrim', async ({ page }) => {
  await openScene(page, 'scene=art')
  const panel = page.locator('.teal-glass:visible').first()
  expect(await filterOf(panel)).toContain('blur')
  expect(await alphaOf(panel)).toBeLessThan(255)
  await panel.evaluate((element) => element.insertAdjacentHTML('beforeend', '<div class="teal-glass" data-testid="nested">Nested</div>'))
  await expectSolid(page.getByTestId('nested'))

  await openScene(page, 'scene=dialog')
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(await filterOf(page.locator('.teal-dialog-overlay'))).toBe('none')
})

test('an app can switch glass off for a slow machine', async ({ page }) => {
  await openScene(page, 'scene=art')
  await page.evaluate(() => document.documentElement.setAttribute('data-teal-glass', 'off'))
  await expectSolid(page.locator('.teal-glass:visible').first())
})

test('forced colours replace glass with a system surface', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await openScene(page, 'scene=art')
  expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true)
  await expectSolid(page.locator('.teal-glass:visible').first())
})

test('reduced transparency makes glass solid', async ({ page, browserName }) => {
  await openScene(page, 'scene=art')
  if (browserName === 'chromium') {
    const session = await page.context().newCDPSession(page)
    await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] })
    await expectSolid(page.locator('.teal-glass:visible').first())
    return
  }
  // Only Chromium can emulate the preference, so check that the rule shipped.
  const shipped = await page.evaluate(async () => {
    const sheets = await Promise.all(Array.from(document.querySelectorAll('link[rel="stylesheet"]'), async (link) => (await fetch(link.href)).text()))
    return sheets.some((css) => /prefers-reduced-transparency:\s*reduce\)\s*\{\s*\.teal-glass/.test(css))
  })
  expect(shipped).toBe(true)
})

test('table headers and sidebar labels start where their content starts', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openScene(page, 'scene=dashboard')
  const textLeft = (locator) => locator.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    return Math.round(range.getBoundingClientRect().left)
  })
  const widthOf = (locator) => locator.evaluate((element) => element.getBoundingClientRect().width)
  const nav = page.getByRole('navigation', { name: 'Workspace' })
  const link = await textLeft(nav.getByText('Services', { exact: true }))
  expect(await textLeft(nav.getByText('Activity', { exact: true }))).toBe(link)
  expect(await widthOf(nav.getByRole('button', { name: 'Activity' }))).toBe(await widthOf(nav.getByRole('link', { name: 'Services' })))
  expect(await textLeft(page.getByRole('columnheader', { name: 'Service' }))).toBe(await textLeft(page.getByRole('cell', { name: 'gateway' })))

  for (const module of ['tree-grid', 'chart-container']) {
    await page.goto(`/modules/${module}`)
    const showTable = page.getByRole('button', { name: 'Show data table' })
    if (module === 'chart-container') await showTable.first().click()
    const headers = page.locator('#examples th, #examples [role="columnheader"]')
    await expect(headers.first()).toBeVisible()
    expect(await headers.evaluateAll((cells) => cells.map((cell) => getComputedStyle(cell).textAlign))).not.toContain('center')
  }
})

test('a focused field shows one ring, also when it is invalid or in a group', async ({ page }) => {
  await page.goto('/modules/input-group')
  const input = page.locator('#examples input').first()
  await expect(input).toBeVisible()
  await page.addStyleTag({ content: STILL })
  for (const invalid of ['false', 'true']) {
    await input.evaluate((element, invalid) => element.setAttribute('aria-invalid', invalid), invalid)
    await page.keyboard.press('Tab')
    await input.focus()
    const [inner, group] = await input.evaluate((element) => [element, element.closest('.teal-input-group')].map((node) => getComputedStyle(node).boxShadow))
    expect(inner.replace(/rgba\(0, 0, 0, 0\) 0px 0px 0px 0px,? ?/g, ''), `inner input, invalid ${invalid}`).toMatch(/^(none)?$/)
    expect(group, `group, invalid ${invalid}`).toContain('4px')
    await input.blur()
  }
})

/** Leaves only what an app without Tailwind gets: the package styles, with no reset and no utilities of its own. */
async function withPackageStylesOnly(page) {
  await page.evaluate(() => document.querySelectorAll('link[rel="stylesheet"], style').forEach((sheet) => sheet.remove()))
  await page.addStyleTag({ path: fileURLToPath(new URL('../../../packages/teal/dist/styles.css', import.meta.url)) })
  await page.addStyleTag({ content: STILL })
}

for (const [styles, reducedMotion] of [['with the docs styles', 'no-preference'], ['with only the package styles', 'no-preference'], ['with reduced motion', 'reduce']]) {
  test(`controls inside a field sit in its middle, ${styles}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await openScene(page, 'scene=layer&layer=field-controls')
    if (styles.includes('only')) await withPackageStylesOnly(page)
    const found = await page.locator('#layer input').evaluateAll((inputs) => inputs.map((input) => {
      const control = Array.from(input.parentElement.querySelectorAll('*')).find((node) => getComputedStyle(node).position === 'absolute')
      const middle = (node) => { const box = node.getBoundingClientRect(); return box.top + box.height / 2 }
      return { name: input.getAttribute('aria-label') ?? 'Due', off: control ? Math.abs(middle(control) - middle(input)) : null }
    }))
    expect(found).toHaveLength(11)
    for (const { name, off } of found) {
      expect(off, `${name} has a control`).not.toBeNull()
      expect(off, name).toBeLessThanOrEqual(0.5)
    }
  })
}

test('reduced motion stops the press effect of a button and leaves its place alone', async ({ page }) => {
  const placed = async (reducedMotion) => {
    await page.emulateMedia({ reducedMotion })
    await openContent(page, 'content-text', 1280)
    const arrow = page.getByRole('button', { name: 'Next slide' })
    const before = await arrow.boundingBox()
    await arrow.hover()
    await page.mouse.down()
    const pressed = await arrow.boundingBox()
    await page.mouse.up()
    return { before, pressed }
  }
  const moving = await placed('no-preference')
  const still = await placed('reduce')
  expect(still.before.y).toBeCloseTo(moving.before.y, 0)
  expect(moving.pressed.width).toBeLessThan(moving.before.width)
  expect(still.pressed.width).toBe(still.before.width)
})

test('a dialog opens in the middle of an app that has only the package styles', async ({ page }) => {
  await openScene(page, 'scene=dialog')
  await withPackageStylesOnly(page)
  const box = await page.getByRole('dialog').boundingBox()
  const { width, height } = await page.evaluate(() => ({ width: document.documentElement.clientWidth, height: window.innerHeight }))
  expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(1)
  expect(Math.abs(box.y + box.height / 2 - height / 2)).toBeLessThanOrEqual(1)
})

test('a bar in the flow of the page is solid, and shows its parent inside glass', async ({ page }) => {
  await openScene(page, 'scene=layer&layer=flow-bars')
  for (const id of ['top-bar', 'sidebar', 'action-bar', 'sticky-header']) await expectSolid(page.getByTestId(id))
  await expect(page.getByTestId('sidebar')).toHaveCSS('border-inline-end-width', '1px')
  await openScene(page, 'scene=dashboard')
  const nested = page.locator('header.teal-glass .teal-flow-bar')
  expect(await alphaOf(nested)).toBe(0)
})

for (const theme of ['light', 'dark']) {
  test(`a strong shape leaves no band behind a dialog, menu or popover, ${theme}`, async ({ page, browserName }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    for (const layer of ['dialog', 'menu', 'popover']) {
      const painted = await openGlassScene(page, `scene=layer&layer=${layer}`, browserName)
      if (layer !== 'dialog') await press('button')(page)
      const panel = page.locator('.teal-glass-thick').last()
      const box = await panel.boundingBox()
      const steps = {}
      const shades = {}
      for (const behind of ['page', 'button', 'table', 'shade']) {
        await page.locator('[data-scene-art]').evaluate((art, { behind, box }) => {
          const shapes = {
            page: [],
            shade: ['inset:0;background:rgb(70 80 60)'],
            button: [`left:${box.x - 40}px;width:${box.width + 80}px;top:${box.y + box.height / 2 - 22}px;height:44px;border-radius:11px;background:var(--teal-color-primary)`],
            table: Array.from({ length: 20 }, (_, row) => `left:0;right:0;top:${row * 80}px;height:40px;background:var(--teal-color-surface-container-highest)`),
          }
          art.style.background = 'var(--teal-surface-page)'
          art.innerHTML = shapes[behind].map((style) => `<div style="position:absolute;${style}"></div>`).join('')
        }, { behind, box })
        const hidden = await page.addStyleTag({ content: '#layer > *, .teal-glass-thick * { visibility: hidden !important; }' })
        // A column of 8px spots down the middle, away from the edges.
        const spots = await paintedColumn(page, { x: Math.round(box.x + box.width / 2), y: Math.round(box.y) + 8, height: Math.floor(Math.min(box.height, 900) - 16) })
        await hidden.evaluate((node) => node.remove())
        shades[behind] = spots[Math.floor(spots.length / 2)]
        steps[behind] = Math.max(...spots.map((_, start) => { const near = spots.slice(start, start + 6); return Math.max(...near) - Math.min(...near) }))
      }
      // A button may dissolve completely, so a shade behind the whole panel proves that this measures glass.
      if (painted) expect(Math.abs(shades.page - shades.shade), `${layer}: the shade behind it reaches the panel`).toBeGreaterThan(3)
      // Largest change of CIELAB lightness over 40px. At 12px of blur it was 11 to 19.
      expect(steps.button, `${layer} over a button`).toBeLessThanOrEqual(2)
      expect(steps.table, `${layer} over a striped table`).toBeLessThanOrEqual(2)
    }
  })
}

test('the page wash is opt-in and ships in the package styles', async ({ page }) => {
  const paint = () => page.locator('h1').evaluate((element) => {
    for (let node = element; node; node = node.parentElement) {
      if (getComputedStyle(node).backgroundImage !== 'none') return getComputedStyle(node).backgroundImage
    }
    return 'none'
  })
  await openScene(page, 'scene=dashboard')
  expect(await paint()).toBe('none')
  await openScene(page, 'scene=dashboard&wash=1')
  expect(await paint()).toContain('radial-gradient')
})

test('a number field is as high as other fields, with stepper buttons that are easy to hit', async ({ page }) => {
  await openScene(page, 'scene=layer&layer=form-fields')
  const heightOf = async (field) => (await field.boundingBox()).height
  const number = page.getByLabel('Copies to keep')
  expect(await heightOf(number)).toBe(await heightOf(page.getByLabel('Card')))
  for (const name of ['Increment', 'Decrement']) {
    const { width, height } = await page.getByRole('button', { name }).first().boundingBox()
    expect(Math.min(width, height), name).toBeGreaterThanOrEqual(24)
  }
})

for (const theme of ['light', 'dark']) {
  test(`form controls stay readable and inside their card, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    for (const layer of ['form-fields', 'form-choices', 'form-long', 'form-states', 'transfer-list']) {
      await page.setViewportSize({ width: 390, height: 980 })
      await openScene(page, `scene=layer&layer=${layer}`)
      const outside = await page.locator('#layer').evaluate((scene) => {
        const edge = scene.firstElementChild.getBoundingClientRect().right
        return Array.from(scene.querySelectorAll('*')).filter((element) => element.getBoundingClientRect().right > edge).map((element) => element.outerHTML.slice(0, 120))
      })
      expect(outside, layer).toEqual([])
      await expectReadable(page, '#layer', { where: layer })
    }
  })
}

/** Solid content: tables, lists, charts and viewers. The scenes live in src/pages/SurfaceData.jsx and SurfaceContent.jsx. */
const content = ['data-tables', 'data-lists', 'data-charts', 'data-more-charts', 'data-viewers', 'content-feedback', 'content-cards', 'content-text']

/** Opens a content scene in a window as high as the scene, so all of it is painted. */
async function openContent(page, id, width) {
  await page.setViewportSize({ width, height: 900 })
  await openScene(page, `scene=content&content=${id}`)
  const height = await page.locator('#content').evaluate((scene) => Math.ceil(scene.getBoundingClientRect().bottom) + 40)
  await page.setViewportSize({ width, height })
}

for (const theme of ['light', 'dark']) {
  test(`content stays readable on a phone and never widens the page, ${theme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    for (const id of content) {
      await openContent(page, id, 390)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${id} scrolls sideways`).toBeLessThanOrEqual(0)
      await expectReadable(page, '#content', { where: id })
    }
  })
}

test('chart text keeps its size on a phone', async ({ page }) => {
  for (const id of ['data-charts', 'data-more-charts']) {
    await openContent(page, id, 390)
    const small = await page.locator('#content .teal-chart text').evaluateAll((texts) => texts
      .map((text) => ({ label: text.textContent, size: parseFloat(getComputedStyle(text).fontSize) * Math.hypot(text.getScreenCTM().a, text.getScreenCTM().b) }))
      .filter(({ size }) => size < 10.5))
    expect(small, id).toEqual([])
  }
})

test('content is solid: it never blurs what is behind it', async ({ page }) => {
  for (const id of content) {
    await openContent(page, id, 1280)
    const blurred = await page.locator('#content').evaluate((scene) => Array.from(scene.querySelectorAll('*')).filter((element) => {
      const style = getComputedStyle(element)
      return (style.backdropFilter || style.webkitBackdropFilter || 'none') !== 'none'
    }).length)
    expect(blurred, id).toBe(0)
  }
})

test('forced colours keep the values that a fill shows', async ({ browserName, page }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can emulate forced colours')
  await page.emulateMedia({ forcedColors: 'active' })
  for (const id of ['data-more-charts', 'content-feedback', 'content-cards']) {
    await openContent(page, id, 1280)
    const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    const fills = await page.locator('#content .teal-fill').evaluateAll((elements) => elements.map((element) => getComputedStyle(element).backgroundColor))
    expect(fills.length, id).toBeGreaterThan(1)
    expect(fills, id).not.toContain(canvas)
  }
  await openContent(page, 'data-lists', 1280)
  expect(await page.locator('[aria-current="page"]').evaluate((element) => parseFloat(getComputedStyle(element).borderTopWidth))).toBeGreaterThan(0)
})

test('charts and code start at their left end in a right-to-left page', async ({ page }) => {
  await openContent(page, 'data-more-charts', 390)
  await page.evaluate(() => { document.documentElement.dir = 'rtl' })
  for (const text of ['Move the photos', 'Jan']) {
    const box = await page.locator('#content text', { hasText: text }).first().boundingBox()
    expect(box.x, text).toBeGreaterThan(0)
  }
  await openContent(page, 'data-viewers', 390)
  await page.evaluate(() => { document.documentElement.dir = 'rtl' })
  expect(await page.getByText('/srv/library', { exact: false }).last().evaluate((element) => getComputedStyle(element).direction)).toBe('ltr')
})

test('steps wrap on a phone instead of running into each other', async ({ page }) => {
  await openContent(page, 'content-cards', 390)
  const steps = page.locator('ol:has(> [aria-current="step"])')
  const boxes = await steps.locator('> li').evaluateAll((items) => items.map((item) => Array.from(item.querySelectorAll('span'), (part) => part.getBoundingClientRect()).reduce((all, box) => ({ left: Math.min(all.left, box.left), right: Math.max(all.right, box.right), top: Math.min(all.top, box.top), bottom: Math.max(all.bottom, box.bottom) }))))
  for (const [index, a] of boxes.entries()) {
    for (const b of boxes.slice(index + 1)) expect(a.right <= b.left || a.bottom <= b.top, `step ${index + 1}`).toBe(true)
  }
})

test('the text of an alert stays beside its icon when a grid stretches the alert', async ({ page }) => {
  await openContent(page, 'content-feedback', 1440)
  const alert = page.locator('#content :is([role="status"], [role="alert"]):has(> .teal-icon-tile):has(p)').first()
  const drop = await alert.evaluate((node) => {
    node.style.height = '160px'
    return node.querySelector('p').getBoundingClientRect().top - node.querySelector('.teal-icon-tile').getBoundingClientRect().top
  })
  expect(Math.abs(drop)).toBeLessThan(8)
})

test('controls inside content are big enough to hit', async ({ page }) => {
  for (const id of ['content-feedback', 'content-cards', 'content-text']) {
    await openContent(page, id, 390)
    const small = await page.locator('#content button').evaluateAll((buttons) => buttons.map((button) => ({ label: button.getAttribute('aria-label') ?? button.textContent, box: button.getBoundingClientRect() })).filter(({ box }) => Math.min(box.width, box.height) < 24).map(({ label, box }) => `${label} ${box.width}x${box.height}`))
    expect(small, id).toEqual([])
  }
})
