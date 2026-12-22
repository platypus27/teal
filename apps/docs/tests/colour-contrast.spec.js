import { expect, test } from '@playwright/test'

// Evaluate the actual foreground, border, SVG mark, or focus color against the
// composited background. Canvas resolves CSS Color 4 and color-mix in each engine.
async function ratios(locator, kind = 'text') {
  return locator.evaluateAll((elements, kind) => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const rgba = (colour) => {
      canvas.clearRect(0, 0, 1, 1)
      canvas.fillStyle = colour
      canvas.fillRect(0, 0, 1, 1)
      return Array.from(canvas.getImageData(0, 0, 1, 1).data, (channel) => channel / 255)
    }
    const over = ([r, g, b, alpha], below) => [r, g, b].map((value, i) => alpha * value + (1 - alpha) * below[i])
    function background(node) {
      if (!node) return [1, 1, 1]
      const paint = rgba(getComputedStyle(node).backgroundColor)
      return paint[3] === 1 ? paint.slice(0, 3) : over(paint, background(node.parentElement))
    }
    function luminance(rgb) {
      return rgb.reduce((total, value, i) => {
        const linear = value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4
        return total + linear * [.2126, .7152, .0722][i]
      }, 0)
    }
    const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05)

    return elements.map((element) => {
      const style = getComputedStyle(element)
      const surface = background(element)
      const outside = background(element.parentElement)
      if (kind === 'border') {
        const line = over(rgba(style.borderTopColor), surface)
        return Math.min(contrast(line, surface), contrast(line, outside))
      }
      if (kind === 'focus') {
        const paints = style.boxShadow.match(/(?:rgb[a]?|color|oklch)\([^)]*\)/g) ?? []
        return Math.max(1, ...paints.map((paint) => contrast(over(rgba(paint), outside), outside)))
      }
      const paint = { fill: style.fill, stroke: style.stroke }[kind] ?? style.color
      return contrast(over(rgba(paint), surface), surface)
    })
  }, kind)
}

async function meets(locator, kind, threshold) {
  await expect(locator.first()).toBeVisible()
  await expect.poll(async () => Math.min(...await ratios(locator, kind)), `${kind} for ${locator}`).toBeGreaterThanOrEqual(threshold)
}

for (const theme of ['light', 'dark']) {
  test.describe(`${theme} colour contrast`, () => {
    test.use({ colorScheme: theme, reducedMotion: 'reduce' })

    test('buttons, form controls, feedback, and invalid focus meet their thresholds', async ({ page }) => {
      await page.goto('/visual-qa')
      const primary = page.getByRole('button', { name: 'Primary action' })
      const input = page.getByRole('textbox', { name: 'Workspace name' })
      const invalid = page.getByRole('textbox', { name: 'Description' })
      await meets(input, 'border', 3)
      await meets(invalid, 'border', 3)
      await meets(page.getByRole('heading', { level: 1, name: 'Visual QA' }), 'text', 3)
      await meets(primary, 'text', 4.5)
      await primary.hover()
      await meets(primary, 'text', 4.5)
      await meets(page.getByText('Healthy', { exact: true }), 'text', 4.5)
      await meets(page.getByText('Review required', { exact: true }), 'text', 4.5)
      const notice = page.getByRole('status').filter({ hasText: 'Changes saved' })
      await meets(notice.locator('svg'), 'stroke', 3)
      await page.keyboard.press('Tab')
      await invalid.focus()
      await expect(invalid).toBeFocused()
      await meets(invalid, 'focus', 3)
    })

    test('error summary keeps its error message readable on hover', async ({ page }) => {
      const response = await page.goto('/modules/form-error-summary')
      expect(response?.ok()).toBe(true)
      await expect(page.getByRole('heading', { level: 1, name: 'Form Error Summary' })).toBeVisible()
      const link = page.locator('#examples a[href="#demo-email"]')
      await meets(link, 'text', 4.5)
      await link.hover()
      await meets(link, 'text', 4.5)
    })

    test('chart data marks and labels are readable', async ({ page }) => {
      await page.goto('/modules/bar-chart')
      const chart = page.getByRole('img', { name: 'Revenue and costs per quarter', exact: true })
      // The axis/grid strokes are decorative. Position is supported by numeric
      // labels and the same values are available in the accessible data table.
      await meets(chart.locator('rect[role=img]'), 'fill', 3)
      await meets(chart.locator('text'), 'fill', 4.5)
      const table = page.getByRole('button', { name: 'Show data table' }).first()
      await table.click()
      await expect(page.getByRole('button', { name: 'Hide data table' })).toHaveAttribute('aria-expanded', 'true')
    })

    test('colour swatches keep both their labels and token names readable', async ({ page }) => {
      await page.goto('/foundations')
      const swatches = page.getByRole('button', { name: /--teal-color-/ })
      await expect(swatches).toHaveCount(13)
      await meets(swatches, 'text', 4.5)
    })
  })
}
