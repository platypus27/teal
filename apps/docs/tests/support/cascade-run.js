import { expect } from '@playwright/test'
import { installProbe } from './cascade-probe.js'

export const contexts = [
  { label: 'desktop light', width: 1280, height: 900, dark: false },
  { label: 'desktop dark', width: 1280, height: 900, dark: true },
  { label: 'phone light', width: 390, height: 800, dark: false },
  { label: 'phone dark', width: 390, height: 800, dark: true },
]
export const orders = ['after', 'before']

/**
 * Opens the fixture page of one export, opens whatever has to be open and waits for the app class to
 * reach the DOM. Returns the status the page reports: 'fixture', 'no-class-prop' or 'not-rendered'.
 */
export async function openFixture(page, name) {
  await page.goto(`/cascade-fixtures?c=${name}`)
  await page.waitForFunction(() => window.__cascade?.ready)
  const status = await page.evaluate(() => window.__cascade.status)
  if (status !== 'fixture') return status
  await expect(page.locator('[data-fixture-error]'), 'the fixture must render').toHaveCount(0)
  // Overlays without an open prop are opened by their own trigger, the way a person would.
  for (const [attribute, act] of [['data-tc-open', (locator) => locator.click()], ['data-tc-hover', (locator) => locator.hover()]]) {
    const trigger = page.locator(`[${attribute}]`).first()
    if (await trigger.count()) await act(trigger)
  }
  const opener = await page.evaluate(() => window.__cascade.opener)
  if (opener) await page.locator(opener).first().click()
  await expect.poll(() => page.locator('.tc-mark').count(), 'the app class must reach the DOM').toBeGreaterThan(0)
  return status
}

/**
 * Measures every element that carries an app class in every context, state and stylesheet order.
 * `applyState(state, elements)` puts the page in the state; `clearState` takes it away again.
 * Returns what lost, keyed by slot, element and property.
 */
export async function collectLosses(page, { states, applyState, clearState, contextList = contexts, orderList = orders }) {
  await page.evaluate(installProbe)
  const elements = await page.evaluate(() => window.__tc.init())
  const slots = await page.evaluate(() => window.__cascade.slots)
  for (const slot of slots) expect(elements.some((element) => element.slot === slot), `the class passed as ${slot} must reach the DOM`).toBe(true)

  const found = new Map()
  // What held while each case was measured: `hover` and `focusVisible`, true when some marked element matched it.
  const heldStates = new Map()
  found.heldStates = heldStates
  for (const context of contextList) {
    await page.setViewportSize({ width: context.width, height: context.height })
    await page.evaluate((dark) => document.documentElement.classList.toggle('dark', dark), context.dark)
    for (const state of states) {
      await applyState(state, elements)
      for (const order of orderList) {
        const { losses, held } = await page.evaluate((o) => window.__tc.measure(o), order)
        heldStates.set(`${context.label}, ${state.label}, app sheet ${order} Teal`, held)
        for (const loss of losses) {
          const element = elements[loss.index]
          const key = `${element.slot} ${element.label} ${loss.name}${loss.inline ? ' (inline style)' : ''}`
          const entry = found.get(key) ?? { where: new Set(), got: loss.got, want: loss.want, inline: loss.inline, property: loss.name }
          entry.where.add(`${context.label}, ${state.label}, app sheet ${order} Teal`)
          found.set(key, entry)
        }
      }
      await clearState(state, elements)
    }
  }
  return found
}

const matches = (exemption, property) => (typeof exemption.property === 'string' ? exemption.property === property : exemption.property.test(property))

/** What lost and is not an exempt inline style, and the exemptions nothing matched. */
export function judge(found, exemptions) {
  const failures = []
  const used = new Set()
  for (const [key, entry] of found) {
    const exemption = entry.inline ? exemptions.find((candidate) => matches(candidate, entry.property)) : undefined
    if (exemption) { used.add(exemption); continue }
    const where = [...entry.where]
    failures.push(`${key}: the app class declares ${entry.want}, the element computes ${entry.got} (${where.length} cases, first: ${where[0]})`)
  }
  return { failures, unused: exemptions.filter((exemption) => !used.has(exemption)).map((exemption) => String(exemption.property)) }
}
