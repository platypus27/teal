import { access, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { createServer } from 'node:http'
import { promisify } from 'node:util'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import postcss from 'postcss'

const exec = promisify(execFile)
const root = resolve(import.meta.dirname, '..')
const workspaceRoot = resolve(root, '../..')
const packageJson = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))

async function run(command, args, cwd = workspaceRoot) {
  const { stdout, stderr } = await exec(command, args, { cwd, env: process.env, maxBuffer: 10 * 1024 * 1024 })
  if (stdout) process.stdout.write(stdout)
  if (stderr) process.stderr.write(stderr)
}

/** The cascade layers of a stylesheet in the order they first appear at the top level, by statement or by block. */
function layerOrder(css) {
  const names = []
  for (const node of postcss.parse(css).nodes) {
    if (node.type !== 'atrule' || node.name !== 'layer') continue
    for (const name of node.params.split(',').map((part) => part.trim()).filter(Boolean)) if (!names.includes(name)) names.push(name)
  }
  return names
}

async function verifyCompiledConsumer(consumer, layered) {
  const directory = resolve(consumer, 'dist')
  const server = createServer(async (request, response) => {
    const pathname = new URL(request.url ?? '/', 'http://localhost').pathname
    const file = resolve(directory, pathname === '/' ? 'index.html' : `.${pathname}`)
    if (!file.startsWith(directory)) {
      response.writeHead(403).end()
      return
    }
    try {
      const body = await readFile(file)
      const contentType = file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'text/javascript' : 'text/html'
      response.writeHead(200, { 'content-type': contentType }).end(body)
    } catch {
      response.writeHead(404).end()
    }
  })

  let browser
  try {
    await new Promise((resolveListening) => server.listen(0, '127.0.0.1', resolveListening))
    const address = server.address()
    if (!address || typeof address === 'string') throw new Error('Packed consumer server did not expose a port')

    browser = await chromium.launch({ headless: true })
    const page = await browser.newPage()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(`http://127.0.0.1:${address.port}`)
    const styles = await page.evaluate(() => {
      const computed = (id) => getComputedStyle(document.getElementById(id))
      const root = getComputedStyle(document.documentElement)
      return {
        alert: { borderStyle: computed('consumer-alert').borderStyle, borderWidth: computed('consumer-alert').borderWidth },
        avatarSize: { height: computed('consumer-avatar').height, width: computed('consumer-avatar').width },
        badgeHeight: computed('consumer-badge').height,
        buttonHeight: computed('consumer-button').height,
        card: {
          borderRadius: computed('consumer-card').borderRadius,
          borderStyle: computed('consumer-card').borderStyle,
          borderWidth: computed('consumer-card').borderWidth,
        },
        controlRadius: root.getPropertyValue('--teal-radius-control').trim(),
        inputBackground: computed('consumer-input').backgroundColor,
        genericBackground: computed('generic-primary').backgroundColor,
        overrideBackgrounds: ['hex', 'rgb', 'hsl', 'oklch', 'var'].map((format) =>
          computed(`override-${format}`).backgroundColor
        ),
        tabsHeight: getComputedStyle(document.querySelector('[role="tablist"]')).height,
      }
    })
    if (styles.alert.borderStyle !== 'solid' || styles.alert.borderWidth !== '1px') {
      throw new Error(`Compiled Alert border is not visible: ${JSON.stringify(styles.alert)}`)
    }
    if (styles.card.borderStyle !== 'solid' || styles.card.borderWidth !== '1px' || styles.card.borderRadius !== '18px') {
      throw new Error(`Compiled Card surface is incorrect: ${JSON.stringify(styles.card)}`)
    }
    if (styles.buttonHeight !== '40px') throw new Error(`Compiled Button height changed: ${styles.buttonHeight}`)
    if (styles.avatarSize.height !== '40px' || styles.avatarSize.width !== '40px') {
      throw new Error(`Compiled Avatar dimensions changed: ${JSON.stringify(styles.avatarSize)}`)
    }
    if (styles.badgeHeight !== '20px') throw new Error(`Compiled Badge height changed: ${styles.badgeHeight}`)
    if (styles.tabsHeight !== '44px') throw new Error(`Compiled Tabs height changed: ${styles.tabsHeight}`)
    if (styles.inputBackground === 'rgba(0, 0, 0, 0)') throw new Error('Compiled Input background is transparent')
    if (styles.controlRadius !== '.6875rem') throw new Error(`Compiled token value is incorrect: ${styles.controlRadius}`)
    if (styles.genericBackground !== 'rgb(255, 0, 255)') {
      throw new Error(`Application utility did not retain its own primary color: ${styles.genericBackground}`)
    }
    if (styles.overrideBackgrounds.some((color) => color === 'rgba(0, 0, 0, 0)')) {
      throw new Error(`A complete CSS color override was rejected: ${JSON.stringify(styles.overrideBackgrounds)}`)
    }
    if (new Set(styles.overrideBackgrounds).size !== styles.overrideBackgrounds.length) {
      throw new Error(`Complete CSS color formats did not produce distinct colors: ${JSON.stringify(styles.overrideBackgrounds)}`)
    }

    // An app's class beats Teal's own for the same property, with its sheet before or after Teal's.
    const appClasses = await page.evaluate(() => {
      const read = (id) => {
        const style = getComputedStyle(document.getElementById(id))
        return { padding: `${style.paddingTop} ${style.paddingLeft}`, background: style.backgroundColor, radius: style.borderTopLeftRadius }
      }
      return { before: read('app-before-button'), after: read('app-after-button'), field: read('app-before-input'), plain: read('consumer-button') }
    })
    const wants = {
      before: { padding: '13px 13px', background: 'rgb(1, 2, 3)', radius: '3px' },
      after: { padding: '17px 17px', background: 'rgb(4, 5, 6)', radius: '5px' },
      field: { padding: '13px 13px', background: 'rgb(1, 2, 3)', radius: '3px' },
    }
    for (const [name, want] of Object.entries(wants)) {
      if (JSON.stringify(appClasses[name]) !== JSON.stringify(want)) {
        throw new Error(`An app class did not win over Teal (${name}${layered ? ', layered app' : ''}): ${JSON.stringify(appClasses[name])}, wanted ${JSON.stringify(want)}`)
      }
    }
    // The reset layer of a layered app sits below Teal's, so Teal's padding still holds on a button without an app class
    // (16px at the sides: the reset says 0).
    if (appClasses.plain.padding.split(' ')[1] !== '16px') {
      throw new Error(`A reset layer of the app beat Teal's own padding: ${JSON.stringify(appClasses.plain)}`)
    }

    await page.locator('#consumer-button').focus()
    const focusStyle = await page.locator('#consumer-button').evaluate((element) => {
      const style = getComputedStyle(element)
      return { boxShadow: style.boxShadow, outlineWidth: style.outlineWidth }
    })
    if (focusStyle.boxShadow === 'none' || focusStyle.outlineWidth !== '2px') {
      throw new Error(`Keyboard focus indicator is missing: ${JSON.stringify(focusStyle)}`)
    }

    const activeState = await page.locator('#consumer-button').evaluate((element) => {
      const className = element.getAttribute('class') ?? ''
      // Teal's rules sit inside an `@layer` block, so walk into grouping rules (layer, media) to find the style rules.
      // A style rule has a (mostly empty) cssRules list of its own in current browsers: keep the rule, then add its children.
      const flatten = (rules) => Array.from(rules).flatMap((rule) => [rule, ...(rule.cssRules ? flatten(rule.cssRules) : [])])
      const packagedRules = Array.from(document.styleSheets).flatMap((sheet) => flatten(sheet.cssRules))
      return {
        hasClass: className.includes('[&:not(:disabled)]:active:teal-u-scale-[0.98]'),
        hasRule: packagedRules.some(
          (rule) =>
            rule.selectorText?.includes('.\\[\\&\\:not\\(\\:disabled\\)\\]\\:active\\:teal-u-scale-\\[0\\.98\\]:active:not(:disabled)') &&
            Number.parseFloat(rule.style?.getPropertyValue('--tw-scale-x')) === 0.98,
        ),
      }
    })
    if (!activeState.hasClass || !activeState.hasRule) {
      throw new Error(`Packed consumer button lost its active transform wiring: ${JSON.stringify(activeState)}`)
    }

    const disabledState = await page.locator('#consumer-disabled-button').evaluate((element) => {
      const style = getComputedStyle(element)
      return {
        className: element.getAttribute('class') ?? '',
        backgroundColor: style.backgroundColor,
        color: style.color,
        cursor: style.cursor,
      }
    })
    const alphaOf = (value) => {
      const slashForm = value.match(/\/\s*([\d.]+)\s*\)/)
      if (slashForm) return Number(slashForm[1])
      const channels = value.match(/rgba?\(([^)]+)\)/)?.[1].split(',').map((part) => Number(part.trim())) ?? []
      return channels.length === 4 ? (channels[3] ?? 1) : 1
    }
    if (
      !disabledState.className.includes('disabled:teal-u-bg-on-surface/[0.12]') ||
      !disabledState.className.includes('disabled:teal-u-text-on-surface/[0.38]') ||
      !disabledState.className.includes('disabled:teal-u-cursor-not-allowed') ||
      alphaOf(disabledState.backgroundColor) > 0.2 ||
      alphaOf(disabledState.color) > 0.5 ||
      disabledState.cursor !== 'not-allowed'
    ) {
      throw new Error(`Packed consumer button lost its disabled state wiring: ${JSON.stringify(disabledState)}`)
    }

    // Links composed through Button asChild keep hover feedback (the
    // :not(:disabled) guard matches anchors), while disabled buttons stay inert.
    const idleAnchorBackground = await page.locator('#consumer-anchor').evaluate((element) => getComputedStyle(element).backgroundColor)
    await page.locator('#consumer-anchor').hover()
    await page.waitForTimeout(300)
    const hoveredAnchorBackground = await page.locator('#consumer-anchor').evaluate((element) => getComputedStyle(element).backgroundColor)
    if (idleAnchorBackground === hoveredAnchorBackground) {
      throw new Error(`Anchor composed from Button lost its hover feedback: ${idleAnchorBackground}`)
    }

    const idleDisabledBackground = await page.locator('#consumer-disabled-button').evaluate((element) => getComputedStyle(element).backgroundColor)
    await page.locator('#consumer-disabled-button').hover()
    await page.waitForTimeout(300)
    const hoveredDisabled = await page.locator('#consumer-disabled-button').evaluate((element) => {
      const style = getComputedStyle(element)
      return { backgroundColor: style.backgroundColor, cursor: style.cursor }
    })
    if (hoveredDisabled.backgroundColor !== idleDisabledBackground || hoveredDisabled.cursor !== 'not-allowed') {
      throw new Error(`Disabled button responded to hover: ${JSON.stringify(hoveredDisabled)}`)
    }

    const invalidInput = page.locator('#consumer-input')
    await invalidInput.evaluate((element) => element.setAttribute('aria-invalid', 'true'))
    await invalidInput.focus()
    if (await invalidInput.evaluate((element) => getComputedStyle(element).boxShadow === 'none')) {
      throw new Error('Invalid focused input lost its focus indicator')
    }

    const requiredForm = page.locator('#required-form')
    if (await requiredForm.evaluate((form) => form.checkValidity())) {
      throw new Error('Required Select did not make its form invalid')
    }
    await page.getByRole('combobox', { name: 'Role' }).click()
    await page.getByRole('option', { name: 'Admin' }).click()
    if (!(await requiredForm.evaluate((form) => form.checkValidity()))) {
      throw new Error('Required Select did not become valid after selection')
    }

    await page.locator('#disabled-card').click({ force: true })
    if ((await page.evaluate(() => window.__tealHarness.cardClicks())) !== 0) {
      throw new Error('Disabled link Card dispatched its click handler')
    }
    if (await page.locator('#disabled-card').getAttribute('tabindex') !== '-1') {
      throw new Error('Disabled link Card remained in sequential focus order')
    }

    await page.evaluate(() => window.__tealHarness.retryAvatar())
    await page.locator('#retry-avatar img').waitFor()

    if (await page.locator('.dynamic-table').getAttribute('tabindex') !== null) {
      throw new Error('Non-overflowing Table was initially focusable')
    }
    await page.evaluate(() => window.__tealHarness.expandTable())
    await page.waitForFunction(() => document.querySelector('.dynamic-table')?.getAttribute('tabindex') === '0')

    await page.emulateMedia({ forcedColors: 'active' })
    // teal-focus-ring transitions background-color, so the switch and button
    // colors blend from their light values for ~200ms after the media change;
    // let that settle before reading computed styles.
    await page.waitForTimeout(300)
    await page.locator('#consumer-button').focus()
    const forcedFocus = await page.locator('#consumer-button').evaluate((element) => {
      const style = getComputedStyle(element)
      return { boxShadow: style.boxShadow, outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth }
    })
    if (forcedFocus.boxShadow !== 'none' || forcedFocus.outlineStyle === 'none' || forcedFocus.outlineWidth !== '2px') {
      throw new Error(`Forced-colors focus indicator is missing: ${JSON.stringify(forcedFocus)}`)
    }

    const systemColor = (name) =>
      page.evaluate((colorName) => {
        const probe = document.createElement('div')
        probe.style.color = colorName
        document.documentElement.appendChild(probe)
        const value = getComputedStyle(probe).color
        probe.remove()
        return value
      }, name)

    const forcedStates = await page.evaluate(() => {
      const read = (id, selector) => {
        const element = document.getElementById(id)
        const target = selector ? element.querySelector(selector) : element
        const style = getComputedStyle(target)
        return { backgroundColor: style.backgroundColor, color: style.color }
      }
      return {
        onTrack: read('consumer-switch-on'),
        onThumb: read('consumer-switch-on', '.teal-switch-thumb'),
        offTrack: read('consumer-switch-off'),
        offThumb: read('consumer-switch-off', '.teal-switch-thumb'),
        disabledButton: read('consumer-disabled-button'),
      }
    })
    const forcedExpected = {
      onTrackBackground: await systemColor('Highlight'),
      onThumbBackground: await systemColor('HighlightText'),
      offTrackBackground: await systemColor('Canvas'),
      offThumbBackground: await systemColor('CanvasText'),
      disabledButtonColor: await systemColor('GrayText'),
      disabledButtonBackground: await systemColor('Canvas'),
    }
    if (forcedStates.onTrack.backgroundColor !== forcedExpected.onTrackBackground) {
      const diag = await page.evaluate(() => {
        const root = document.getElementById('consumer-switch-on')
        const flatten = (list) => Array.from(list).flatMap((rule) => (rule.cssRules ? [rule, ...flatten(rule.cssRules)] : [rule]))
        const rules = Array.from(document.styleSheets).flatMap((sheet) => {
          try { return flatten(sheet.cssRules) } catch { return [] }
        })
        const hc = rules.filter((rule) => rule.cssText?.includes('forced-colors'))
        return {
          className: root.getAttribute('class'),
          state: root.getAttribute('data-state'),
          direction: getComputedStyle(root).direction,
          mediaRules: hc.map((rule) => rule.cssText.slice(0, 400)),
          ruleCount: rules.length,
        }
      })
      throw new Error(`Forced-colors checked switch track is not Highlight: ${JSON.stringify(forcedStates.onTrack)} diag=${JSON.stringify(diag)}`)
    }
    if (forcedStates.onThumb.backgroundColor !== forcedExpected.onThumbBackground) {
      throw new Error(`Forced-colors checked switch thumb is not HighlightText: ${JSON.stringify(forcedStates.onThumb)}`)
    }
    if (forcedStates.offTrack.backgroundColor !== forcedExpected.offTrackBackground) {
      throw new Error(`Forced-colors unchecked switch track is not Canvas: ${JSON.stringify(forcedStates.offTrack)}`)
    }
    if (forcedStates.offThumb.backgroundColor !== forcedExpected.offThumbBackground) {
      throw new Error(`Forced-colors unchecked switch thumb is not CanvasText: ${JSON.stringify(forcedStates.offThumb)}`)
    }
    if (
      forcedStates.disabledButton.color !== forcedExpected.disabledButtonColor ||
      forcedStates.disabledButton.backgroundColor !== forcedExpected.disabledButtonBackground
    ) {
      throw new Error(`Forced-colors disabled button is not GrayText on Canvas: ${JSON.stringify(forcedStates.disabledButton)}`)
    }
  } finally {
    await browser?.close()
    if (server.listening) {
      await new Promise((resolveClosed, reject) => server.close((error) => error ? reject(error) : resolveClosed()))
    }
  }
}

await run(process.execPath, [resolve(root, 'scripts/build.mjs')], root)
const packDir = '/tmp/teal-package-check'
await rm(packDir, { recursive: true, force: true })
await mkdir(packDir, { recursive: true })
const { stdout: packOutput } = await exec('npm', ['pack', '--json', '--workspace', packageJson.name, '--pack-destination', packDir], {
  cwd: workspaceRoot,
  env: process.env,
})
const packResult = JSON.parse(packOutput)
// npm <= 11 returns an array of pack results; npm 12 returns an object keyed
// by workspace name.
const tarball = (Array.isArray(packResult) ? packResult[0] : packResult[packageJson.name])?.filename
if (!tarball) throw new Error('npm pack did not produce a tarball name')

const tarballPath = resolve(packDir, tarball)
await exec('npm', ['exec', '--workspace', packageJson.name, '--', 'publint', 'run', '--strict', tarballPath], {
  cwd: workspaceRoot,
  env: process.env,
})

const declarationMaps = (await readdir(resolve(root, 'dist'))).filter((file) => file.endsWith('.d.ts.map'))
for (const file of declarationMaps) {
  const map = JSON.parse(await readFile(resolve(root, 'dist', file), 'utf8'))
  for (const source of map.sources ?? []) await access(resolve(root, 'dist', source))
}

const temp = await mkdtemp('/tmp/teal-consumer-')
try {
  for (const reactVersion of ['18', '19']) {
    const consumer = resolve(temp, `react-${reactVersion}`)
    await mkdir(consumer, { recursive: true })
    await writeFile(resolve(consumer, 'package.json'), JSON.stringify({
      name: `teal-package-consumer-react-${reactVersion}`,
      private: true,
      type: 'module',
      dependencies: {
        '@kryv/teal': `file:${tarballPath}`,
        react: `^${reactVersion}.0.0`,
        'react-dom': `^${reactVersion}.0.0`,
      },
      devDependencies: { tailwindcss: '^3.4.19', vite: '^8.1.4' },
    }, null, 2))
    await writeFile(resolve(consumer, 'index.html'), '<div id="root"></div><script type="module" src="/main.js"></script>')
    await writeFile(resolve(consumer, 'main.js'), `import React from 'react'
import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import { Alert, Avatar, Badge, Button, Card, Field, Input, Select, Switch, Table, Tabs } from '@kryv/teal'
import './layers.css'
import './before.css'
import '@kryv/teal/styles.css'
import './app.css'

function Harness() {
  const [avatarSrc, setAvatarSrc] = useState('/missing-avatar.png')
  const [tableText, setTableText] = useState('Short')
  const [cardClicks, setCardClicks] = useState(0)
  useEffect(() => {
    window.__tealHarness = {
      cardClicks: () => cardClicks,
      expandTable: () => setTableText('W'.repeat(600)),
      retryAvatar: () => setAvatarSrc('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"></svg>'),
    }
  }, [cardClicks])

  const override = (format, color) =>
    React.createElement(Button, { id: \`override-\${format}\`, style: { '--teal-color-primary': color } }, format)

  return React.createElement(
    Card,
    { id: 'consumer-card' },
    React.createElement('div', { id: 'generic-primary', className: 'bg-primary' }, 'Application primary'),
    React.createElement(Alert, { id: 'consumer-alert', title: 'Package verified', variant: 'success' }, 'Compiled styles loaded'),
    React.createElement(Avatar, { id: 'consumer-avatar', name: 'Avery Chen' }),
    React.createElement(Avatar, { id: 'retry-avatar', name: 'Ada Lovelace', src: avatarSrc }),
    React.createElement(Badge, { id: 'consumer-badge' }, 'Ready'),
    React.createElement(Field, { label: 'Workspace' }, React.createElement(Input, { id: 'consumer-input', defaultValue: 'Northstar' })),
    React.createElement('form', { id: 'required-form' },
      React.createElement(Field, { label: 'Role', required: true },
        React.createElement(Select, {
          name: 'role',
          required: true,
          options: [{ label: 'Admin', value: 'admin' }],
        }),
      ),
    ),
    React.createElement(Tabs, { 'aria-label': 'Consumer tabs', defaultValue: 'overview', items: [{ value: 'overview', label: 'Overview', content: 'Overview' }] }),
    React.createElement(Button, { id: 'consumer-button', variant: 'secondary' }, 'Continue'),
    React.createElement(Button, { id: 'app-before-button', className: 'app-before' }, 'App class, sheet before Teal'),
    React.createElement(Button, { id: 'app-after-button', className: 'app-after' }, 'App class, sheet after Teal'),
    React.createElement(Input, { id: 'app-before-input', 'aria-label': 'App class on a field', className: 'app-before' }),
    React.createElement(Button, { id: 'consumer-disabled-button', disabled: true }, 'Unavailable'),
    React.createElement(Button, { asChild: true, id: 'consumer-anchor' },
      React.createElement('a', { href: '/anchor-target' }, 'Anchor action')),
    React.createElement(Switch, { id: 'consumer-switch-on', 'aria-label': 'Enabled setting', defaultChecked: true }),
    React.createElement(Switch, { id: 'consumer-switch-off', 'aria-label': 'Disabled setting', disabled: true }),
    override('hex', '#7c3aed'),
    override('rgb', 'rgb(20 100 200)'),
    override('hsl', 'hsl(140 60% 40%)'),
    override('oklch', 'oklch(60% 0.2 250)'),
    React.createElement(Button, {
      id: 'override-var',
      style: { '--consumer-primary': '#c026d3', '--teal-color-primary': 'var(--consumer-primary)' },
    }, 'var'),
    React.createElement(Card, {
      as: 'a',
      disabled: true,
      href: '/should-not-navigate',
      id: 'disabled-card',
      onClick: () => setCardClicks((value) => value + 1),
    }, 'Disabled card'),
    React.createElement(Table, {
      caption: 'Dynamic',
      columns: [{ key: 'value', header: 'Value', cell: (row) => row.value }],
      getRowKey: () => 'row',
      rows: [{ value: tableText }],
      className: 'dynamic-table',
    }),
  )
}
createRoot(document.getElementById('root')).render(React.createElement(Harness))
`)
    // The React 19 consumer is a layered app, the React 18 one is not. Both put a sheet of their own before
    // and a sheet after Teal's, and both must see their class win. The layered one has a reset layer that
    // must lose to Teal, and declares the order first, as the docs tell it to.
    const layered = reactVersion === '19'
    await writeFile(resolve(consumer, 'layers.css'), layered ? '@layer app-reset, teal-base, teal;\n' : '')
    const reset = layered ? '@layer app-reset { button, input { padding: 0; border-width: 0; background: none; } }\n' : ''
    await writeFile(resolve(consumer, 'before.css'), `${reset}.app-before { padding: 13px; background-color: rgb(1, 2, 3); border-radius: 3px; }\n`)
    await writeFile(resolve(consumer, 'app.css'), '.bg-primary { background-color: rgb(255 0 255); }\n.app-after { padding: 17px; background-color: rgb(4, 5, 6); border-radius: 5px; }\n')
    await writeFile(resolve(consumer, 'tailwind-input.css'), '@tailwind utilities;')
    await writeFile(resolve(consumer, 'tailwind-content.html'), '<div class="bg-primary bg-teal-primary text-teal-on-primary"></div>')
    await writeFile(resolve(consumer, 'tailwind.config.js'), `import tealPreset from '@kryv/teal/tailwind-preset'
export default {
  presets: [tealPreset],
  content: ['./tailwind-content.html'],
  theme: { extend: { colors: { primary: '#ff00ff' } } },
}
`)
    await writeFile(resolve(consumer, 'ssr.mjs'), "import React from 'react'; import { renderToString } from 'react-dom/server'; import { Button } from '@kryv/teal'; if (!renderToString(React.createElement(Button, null, 'SSR'))) process.exit(1)")
    await run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund'], consumer)
    await run(process.execPath, ['-e', "import('@kryv/teal').then((mod) => { if (!mod.Button || !mod.SidebarItem || !mod.AppSwitcher) throw new Error('public export missing') })"], consumer)
    await run(process.execPath, ['ssr.mjs'], consumer)
    await run('npm', ['exec', '--', 'tailwindcss', '-c', 'tailwind.config.js', '-i', 'tailwind-input.css', '-o', 'public-utilities.css', '--minify'], consumer)
    const publicUtilities = await readFile(resolve(consumer, 'public-utilities.css'), 'utf8')
    for (const expected of ['.bg-primary', '.bg-teal-primary', '.text-teal-on-primary']) {
      if (!publicUtilities.includes(expected)) throw new Error(`Public preset stylesheet is missing ${expected}`)
    }
    await run('npm', ['exec', '--', 'vite', 'build'], consumer)
    const builtAssets = resolve(consumer, 'dist/assets')
    const builtCssFiles = (await readdir(builtAssets)).filter((file) => file.endsWith('.css'))
    if (builtCssFiles.length !== 1) throw new Error(`Expected one compiled consumer stylesheet, found ${builtCssFiles.length}`)
    const builtCss = await readFile(resolve(builtAssets, builtCssFiles[0]), 'utf8')
    for (const expected of ['--teal-radius-control', '--teal-color-primary', '.teal-focus-ring', '.teal-u-bg-primary']) {
      if (!builtCss.includes(expected)) throw new Error(`Packed consumer stylesheet is missing ${expected}`)
    }
    // The bundler and the minifier may merge the order statement into the layer blocks, as Vite does, so the
    // order is read as what the browser sees: the layers in the order they first appear at the top level.
    // A reset layer of the app must come before Teal's, and Teal's base layer before its component layer.
    const layers = layerOrder(builtCss)
    const expectedLayers = reactVersion === '19' ? ['app-reset', 'teal-base', 'teal'] : ['teal-base', 'teal']
    if (JSON.stringify(layers) !== JSON.stringify(expectedLayers)) {
      throw new Error(`The built consumer stylesheet has the layers ${JSON.stringify(layers)}, wanted ${JSON.stringify(expectedLayers)}`)
    }
    if (builtCss.includes('.bg-primary{--tw-bg-opacity')) {
      throw new Error('Packed component CSS leaked the legacy unnamespaced primary utility')
    }
    await verifyCompiledConsumer(consumer, layered)
    await run(process.execPath, ['-e', "Promise.all([import('@kryv/teal/tailwind-preset'), import('@kryv/teal/styles.css', { with: { type: 'css' } }).catch(() => undefined)])"], consumer)
    const installedPackage = resolve(consumer, 'node_modules/@kryv/teal')
    await access(resolve(installedPackage, 'src/Button.tsx'))
    await access(resolve(installedPackage, 'dist/styles.css'))
    await access(resolve(installedPackage, 'dist/base.css'))
    await access(resolve(installedPackage, 'dist/tokens.css'))
    await access(resolve(installedPackage, 'dist/tailwind.preset.js'))
    for (const file of await readdir(resolve(installedPackage, 'dist'))) {
      if (!file.endsWith('.d.ts.map')) continue
      const map = JSON.parse(await readFile(resolve(installedPackage, 'dist', file), 'utf8'))
      for (const source of map.sources ?? []) await access(resolve(installedPackage, 'dist', source))
    }
    // React Server Component consumers (Next.js App Router and friends) import
    // modules directly, so every shipped module must declare itself a client
    // component. The Tailwind preset runs in Node config, not in React.
    for (const file of await readdir(resolve(installedPackage, 'dist'))) {
      if (!file.endsWith('.js') || file === 'tailwind.preset.js') continue
      const contents = await readFile(resolve(installedPackage, 'dist', file), 'utf8')
      if (!contents.startsWith('"use client"') && !contents.startsWith("'use client'")) {
        throw new Error(`dist/${file} is missing the "use client" directive`)
      }
    }
  }
} finally {
  await rm(temp, { recursive: true, force: true })
  await rm(tarballPath, { force: true })
  await rm(packDir, { recursive: true, force: true })
}

console.log(`Verified ${packageJson.name}@${packageJson.version}`)
