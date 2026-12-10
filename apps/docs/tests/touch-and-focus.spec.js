import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Touch-size buttons and dialog focus return, measured and exercised in a real
// browser: jsdom cannot compute the generated utility CSS, so the 44px floor
// is asserted here from bounding boxes, and focus return is driven by keyboard.
const MIN_TARGET = 44

function example(page, title) {
  return page.locator('#examples .space-y-3').filter({ has: page.getByRole('heading', { level: 3, name: title, exact: true }) })
}

async function expectTouchTarget(locator) {
  const box = await locator.boundingBox()
  expect(box, 'target must be rendered').not.toBeNull()
  expect(box.width).toBeGreaterThanOrEqual(MIN_TARGET)
  expect(box.height).toBeGreaterThanOrEqual(MIN_TARGET)
}

async function expectNoAxeViolations(page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()
  expect(results.violations).toEqual([])
}

async function settled(page, dialog) {
  await expect(dialog).toHaveCSS('opacity', '1')
  await page.evaluate(() => document.fonts.ready)
}

test('Button size="touch" renders at least 44px each way and stays unchanged elsewhere', async ({ page }) => {
  await page.goto('/modules/button')
  const block = example(page, 'Touch size')
  await expect(block).toBeVisible()
  await expectTouchTarget(block.getByRole('button', { name: 'Add to album' }))
  await expectTouchTarget(block.getByRole('button', { name: 'Share', exact: true }))
  await expectTouchTarget(block.getByRole('button', { name: 'Search photos' }))
  const compact = await example(page, 'Variants and sizes').getByRole('button', { name: 'Small' }).boundingBox()
  expect(compact.height).toBe(32)
  await expect(block.locator('.teal-button, .teal-icon-button').first()).toBeVisible()
  await expect(block).toHaveScreenshot('touch-buttons.png', { animations: 'disabled' })
})

test('Dialog closeSize="touch": 44px close and footer targets, focus returns to the opener by keyboard', async ({ page, isMobile }) => {
  await page.goto('/modules/dialog')
  const opener = example(page, 'Touch targets and focus return').getByRole('button', { name: 'Share album' })
  await opener.scrollIntoViewIfNeeded()
  // Keyboard-only: focus the opener and activate it.
  await opener.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Share album' })
  await expect(dialog).toBeVisible()
  await settled(page, dialog)

  await expectTouchTarget(dialog.getByRole('button', { name: 'Close' }))
  await expectTouchTarget(dialog.getByRole('button', { name: 'Done' }))
  await expectNoAxeViolations(page)
  await expect(dialog).toHaveScreenshot('dialog-touch-open.png', { animations: 'disabled' })

  // Focus is trapped: Tab cycles inside and never reaches the page behind.
  for (let index = 0; index < 4; index += 1) {
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true)
  }

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()

  // Close button path, and the keyboard focus ring is visible on the returned element.
  await page.keyboard.press('Enter')
  await settled(page, dialog)
  await dialog.getByRole('button', { name: 'Done' }).click()
  await expect(dialog).toBeHidden()
  await expect(opener).toBeFocused()
  if (!isMobile) await expect(opener).not.toHaveCSS('box-shadow', 'none')
})

test('AlertDialog buttonSize="touch" and restoreFocusRef: focus lands on the target when the trigger is removed', async ({ page }) => {
  await page.goto('/modules/alert-dialog')
  const block = example(page, 'Touch size and focus target')
  const revokeAna = block.getByRole('button', { name: 'Revoke Ana' })
  await revokeAna.scrollIntoViewIfNeeded()
  await expectTouchTarget(revokeAna)
  await revokeAna.focus()
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('alertdialog', { name: "Revoke Ana's access?" })
  await expect(dialog).toBeVisible()
  await settled(page, dialog)
  // Radix puts the initial focus on the safe action.
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused()
  await expectTouchTarget(dialog.getByRole('button', { name: 'Cancel' }))
  await expectTouchTarget(dialog.getByRole('button', { name: 'Revoke access' }))
  await expectNoAxeViolations(page)
  await expect(dialog).toHaveScreenshot('alert-dialog-touch-open.png', { animations: 'disabled' })

  // Cancel keeps the trigger, so focus returns to it.
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(revokeAna).toBeFocused()

  // Confirm removes the trigger: focus goes to restoreFocusRef, not the page top.
  // (While the trigger is still in the document it keeps priority, as above.)
  await page.keyboard.press('Enter')
  await settled(page, dialog)
  await page.keyboard.press('Tab')
  await expect(dialog.getByRole('button', { name: 'Revoke access' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(revokeAna).toHaveCount(0)
  await expect(block.getByRole('heading', { name: 'Current shares' })).toBeFocused()
})
