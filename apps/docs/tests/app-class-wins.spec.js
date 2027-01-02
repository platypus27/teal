import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import * as Teal from '@kryv/teal'
import { expect, test } from '@playwright/test'
import { inlineStyle } from './support/app-class-wins-exemptions.js'
import { collectLosses, judge, openFixture } from './support/cascade-run.js'

// An app passes a class to a Teal component, and that class wins: over the component's own class for
// the same property, at every width, in light and dark, at rest and in every pseudo state, whichever
// stylesheet comes first. The promise is one sentence, so the test goes through every export.
//
// For each export the page /cascade-fixtures renders the component in its variants with an app class
// on every prop that takes one. The app class declares a value for every property Teal's stylesheets
// declare anywhere; the browser resolves the cascade, and whatever does not come back as declared lost.
// An export without a fixture fails, so a new component cannot skip this.

const components = Object.entries(Teal)
  .filter(([name, value]) => /^[A-Z][a-z]/.test(name) && (typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value)))
  .map(([name]) => name)
  .sort()

const states = [
  { label: 'rest', forced: [] },
  { label: 'hover', forced: ['hover'] },
  { label: 'active', forced: ['hover', 'active'] },
  { label: 'focus-visible', forced: ['focus', 'focus-visible', 'focus-within'] },
  { label: 'hover+focus-visible', forced: ['hover', 'active', 'focus', 'focus-visible', 'focus-within'] },
]

test.describe('an app class wins', () => {
  test.beforeEach(({ browserName, isMobile }) => {
    // The probe needs Chromium's protocol to force hover, active and focus. The engines are compared in app-class-wins-engines.spec.js.
    test.skip(browserName !== 'chromium' || isMobile, 'Chromium desktop only')
  })

  test('the fixtures and the exports agree', async ({ page }) => {
    await page.goto('/cascade-fixtures')
    await page.waitForFunction(() => window.__cascade?.ready)
    const { names, noClassProp, notRendered } = await page.evaluate(() => window.__cascade)
    const listed = [...names, ...Object.keys(noClassProp), ...Object.keys(notRendered)]
    expect(components.filter((name) => !listed.includes(name)), 'exports without a fixture').toEqual([])
    expect(listed.filter((name) => !components.includes(name)), 'fixtures for exports that no longer exist').toEqual([])
    expect(listed.filter((name, index) => listed.indexOf(name) !== index), 'exports listed twice').toEqual([])
    const reasons = { ...noClassProp, ...notRendered }
    expect(Object.entries(reasons).filter(([, reason]) => reason.trim().length < 20), 'a reason for each export without a fixture').toEqual([])
  })

  test('every prop that takes a class has a fixture', () => {
    const source = join(import.meta.dirname, '../../../packages/teal/src')
    const props = new Set(['className'])
    for (const file of readdirSync(source).filter((name) => /\.tsx?$/.test(name))) {
      for (const [, prop] of readFileSync(join(source, file), 'utf8').matchAll(/^\s+([a-z]\w*ClassName)\??:\s*string/gm)) props.add(prop)
    }
    const used = new Set(['className'])
    const fixtures = join(import.meta.dirname, '../src/fixtures')
    for (const file of readdirSync(fixtures)) {
      for (const [, slot] of readFileSync(join(fixtures, file), 'utf8').matchAll(/\bc\('(\w+)'\)/g)) used.add(slot)
    }
    expect([...props].filter((prop) => !used.has(prop)), 'class props without a fixture').toEqual([])
  })

  for (const name of components) {
    test(name, async ({ page }) => {
      const status = await openFixture(page, name)
      test.skip(status === 'not-rendered', `${name} renders no element of its own`)
      expect(['fixture', 'no-class-prop'], `${name} has no fixture: add one to apps/docs/src/fixtures, or list it in without-class.jsx with a reason`).toContain(status)
      if (status === 'no-class-prop') {
        // The export draws something and takes no class. If a class now reaches it, it has a class prop: write a fixture.
        await page.waitForTimeout(500)
        await expect(page.locator('.tc-mark'), `${name} takes a class now: move it from noClassProp to a fixture`).toHaveCount(0)
        return
      }

      // Chromium's protocol forces the pseudo-classes onto the elements, so each state is measured on every element at once.
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('DOM.enable')
      await cdp.send('CSS.enable')
      const nodeIds = async (elements) => {
        const { root } = await cdp.send('DOM.getDocument', { depth: 0 })
        const ids = []
        for (const element of elements) ids.push((await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[data-tc="${element.index}"]` })).nodeId)
        return ids
      }
      const force = async (elements, forcedPseudoClasses) => {
        for (const nodeId of await nodeIds(elements)) await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses })
      }
      const found = await collectLosses(page, {
        states,
        applyState: (state, elements) => force(elements, state.forced),
        clearState: (state, elements) => force(elements, []),
      })

      const exemptions = inlineStyle[name] ?? []
      const { failures, unused } = judge(found, exemptions)
      expect(failures, `an app class on ${name} lost to Teal`).toEqual([])
      expect(unused, 'exemptions that match nothing').toEqual([])
    })
  }
})
