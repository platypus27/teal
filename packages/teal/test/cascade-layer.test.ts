import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss, { type AtRule, type ChildNode, type Declaration, type Root, type Rule } from 'postcss'
import tailwindcss from 'tailwindcss'
import { cascadeLayer, layerFile } from '../scripts/cascade-layer.mjs'
import { lastSteps } from '../scripts/stylesheet-steps.mjs'

// An app class has to beat any rule of Teal's, whatever its weight or position. The browser ranks a
// declaration in a cascade layer below every declaration outside one, so the whole stylesheet goes
// into one layer as the last step of the build. These tests pin what goes in, what stays out and why.

/** The rules of a stylesheet on one line each, without the whitespace that a formatter adds. */
function flat(node: ChildNode | Root | Declaration): string {
  if (node.type === 'decl') return `${node.prop}:${node.value}${node.important ? '!important' : ''}`
  if (node.type === 'rule') return `${node.selector.replaceAll(/\s*,\s*/g, ',')}{${node.nodes.map(flat).join(';')}}`
  if (node.type === 'atrule') {
    const head = `@${node.name}${node.params ? ` ${node.params.replaceAll(/\s*,\s*/g, ',').replaceAll(/\s+/g, ' ')}` : ''}`
    return node.nodes ? `${head}{${node.nodes.map(flat).join(node.nodes.every((child) => child.type === 'decl') ? ';' : '')}}` : `${head};`
  }
  if (node.type === 'root') return node.nodes.map(flat).join('')
  return ''
}
const run = (css: string) => flat(postcss([cascadeLayer]).process(css, { from: undefined }).root)
const layerOf = (root: Root) => root.nodes.find((node): node is AtRule => node.type === 'atrule' && node.name === 'layer' && Boolean(node.nodes))

describe('cascadeLayer', () => {
  it('puts style rules, media queries and supports blocks in one layer, in their order', () => {
    const out = run('.a{color:red}@media (min-width:1px){.b{color:blue}}@supports (color:red){.c{color:green}}.d{color:black}')
    expect(out).toBe('@layer teal-base,teal;@layer teal{.a{color:red}@media (min-width:1px){.b{color:blue}}@supports (color:red){.c{color:green}}.d{color:black}}')
  })

  it('leaves what is global by name outside: @property, @keyframes and @font-face', () => {
    const out = run('@property --x{syntax:"*";inherits:false}@font-face{font-family:f}@keyframes k{from{opacity:0}}.a{color:red}')
    expect(out).toBe('@layer teal-base,teal;@property --x{syntax:"*";inherits:false}@font-face{font-family:f}@keyframes k{from{opacity:0}}@layer teal{.a{color:red}}')
  })

  it('keeps an import first, because nothing may come before it', () => {
    expect(run('@import "x.css";.a{color:red}')).toBe('@import "x.css";@layer teal-base,teal;@layer teal{.a{color:red}}')
  })

  it('leaves an important declaration outside the layer, in the same media query, and takes it out of the layer', () => {
    // An important declaration in a layer beats an important declaration outside one, so one left inside
    // would take from an app the ability to win that an app has today.
    const out = run('@media (forced-colors:active){.a{color:red!important;margin:0}.b{color:blue!important}}.c{color:green!important}')
    expect(out).toBe('@layer teal-base,teal;@layer teal{@media (forced-colors:active){.a{margin:0}}}@media (forced-colors:active){.a{color:red!important}.b{color:blue!important}}.c{color:green!important}')
  })

  it('drops a rule that the move left empty', () => {
    expect(layerOf(postcss([cascadeLayer]).process('.a{color:red!important}', { from: undefined }).root)?.nodes).toEqual([])
  })

  it('does nothing twice', () => {
    const once = postcss([cascadeLayer]).process('.a{color:red}', { from: undefined }).css
    expect(run(once)).toBe(run('.a{color:red}'))
  })
})

describe('layerFile', () => {
  it('wraps a file that ships by itself, and puts the import first', () => {
    expect(layerFile('@import "./tokens.css";\nhtml { margin: 0 }\n', 'teal-base')).toBe('@layer teal-base, teal;\n@import "./tokens.css";\n@layer teal-base {\nhtml { margin: 0 }\n}\n')
  })
})

/** The stylesheet, made from the same input, config and last steps as the package build. */
async function builtCss() {
  const input = join(import.meta.dirname, '../src/styles.css')
  // Tailwind's command line inlines the one @import; here it is done by hand.
  const source = readFileSync(input, 'utf8').replace("@import './tokens.css';", readFileSync(join(import.meta.dirname, '../src/tokens.css'), 'utf8'))
  return (await postcss([tailwindcss(join(import.meta.dirname, '../tailwind.internal.js')), ...lastSteps]).process(source, { from: input })).root
}

describe('the built stylesheet', () => {
  let css: Root
  beforeAll(async () => { css = await builtCss() }, 60_000)

  it('starts with the order of Teal layers, so an app can put its own below or above them', () => {
    const first = css.nodes.find((node) => node.type !== 'comment')
    expect(first).toMatchObject({ type: 'atrule', name: 'layer', params: 'teal-base,teal' })
  })

  it('holds every rule that sets a property in the layer, except the ones listed here', () => {
    const norm = (text: string) => text.replaceAll(/\s+/g, ' ').replaceAll(/\s*,\s*/g, ',')
    const outside: string[] = []
    css.each((node) => {
      if (node.type === 'rule') outside.push(norm(node.selector))
      else if (node.type === 'atrule' && !['layer', 'property', 'keyframes', 'font-face'].includes(node.name)) {
        node.walkRules((rule) => { outside.push(norm(`@${node.name} ${node.params} ${rule.selector}`)) })
      }
    })
    // Declarations Teal writes as !important so the system colours and the reduced-motion setting stay in charge.
    expect(outside).toEqual([
      '@media (prefers-reduced-motion: reduce) .teal-dialog-overlay,.teal-dialog-content,.teal-popper-content,.teal-toast-root,.teal-accordion-content,.teal-check-indicator,.teal-switch-thumb,.teal-tab-panel,.teal-drawer-content,.teal-progress-spin,.teal-progress-dash',
      '@media (prefers-reduced-motion: reduce) .teal-switch-thumb',
      '@media (forced-colors: active) .teal-switch-root.teal-switch-root.teal-switch-root',
      "@media (forced-colors: active) .teal-switch-root.teal-switch-root[data-state='checked']",
      '@media (forced-colors: active) .teal-switch-thumb.teal-switch-thumb',
      "@media (forced-colors: active) .teal-switch-root.teal-switch-root[data-state='checked'] .teal-switch-thumb",
      '@media (forced-colors: active) .teal-fill.teal-fill',
    ].map(norm))
  })

  it('has no important declaration inside the layer', () => {
    const inside: string[] = []
    layerOf(css)?.walkDecls((declaration) => { if (declaration.important) inside.push(`${(declaration.parent as Rule).selector}{${declaration.prop}}`) })
    expect(inside).toEqual([])
  })

  it('has the whole stylesheet in the layer', () => {
    let rules = 0
    layerOf(css)?.walkRules(() => { rules += 1 })
    expect(rules).toBeGreaterThan(750)
  })

  it('has nothing but important declarations outside the layer, so an app class that is not important always beats it', () => {
    const normal: string[] = []
    css.each((node) => {
      if (node.type === 'atrule' && ['layer', 'property', 'keyframes', 'font-face'].includes(node.name)) return
      if (node.type === 'comment' || node.type === 'decl') return
      node.walkDecls((d) => { if (!d.important) normal.push(`${(d.parent as Rule).selector} ${d.prop}`) })
    })
    expect(normal).toEqual([])
  })
})
