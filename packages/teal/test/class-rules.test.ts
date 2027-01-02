import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss, { type Root, type Rule } from 'postcss'
import selectorParser from 'postcss-selector-parser'
import tailwindcss from 'tailwindcss'
import ts from 'typescript'
import { lastSteps } from '../scripts/stylesheet-steps.mjs'

const root = join(import.meta.dirname, '..')
const source = join(root, 'src')
const files = readdirSync(source).filter((file) => /\.tsx?$/.test(file))

/** Every string in a source file. Comments do not count. */
function stringsIn(file: string) {
  const strings: string[] = []
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) strings.push(node.text)
    ts.forEachChild(node, visit)
  }
  visit(ts.createSourceFile(file, readFileSync(join(source, file), 'utf8'), ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX))
  return strings
}

function classesIn(file: string) {
  return new Set(stringsIn(file).flatMap((text) => text.split(/\s+/)).filter((word) => word.includes('teal-u-')))
}

/** The stylesheet, made from the same input, config and last step as the package build. */
async function builtCss() {
  const input = join(source, 'styles.css')
  return (await postcss([tailwindcss(join(root, 'tailwind.internal.js')), ...lastSteps]).process(readFileSync(input, 'utf8'), { from: input })).root
}

let css: Root
// The first compile loads Tailwind and reads every source file.
beforeAll(async () => { css = await builtCss() }, 60_000)

function classesWithRules() {
  const classes = new Set<string>()
  css.walkRules((rule) => {
    selectorParser((selectors) => selectors.walkClasses((node) => { classes.add(node.value) })).processSync(rule.selector)
  })
  return classes
}

test('every teal-u- class in the source has a rule in the built CSS', () => {
  const known = classesWithRules()
  const dead = files.flatMap((file) => [...classesIn(file)].filter((name) => !known.has(name)).map((name) => `${file}: ${name}`))
  expect(dead).toEqual([])
})

/** Tailwind variables that a rule reads without setting them itself. */
function variablesFromOutside() {
  const reads: { name: string, value: string, hasFallback: boolean }[] = []
  css.walkDecls((declaration) => {
    const inRule = new Set<string>()
    declaration.parent?.each((node) => { if (node.type === 'decl') inRule.add(node.prop) })
    // Read only by a shadow colour utility, which sets the colour first.
    if (declaration.prop === '--tw-shadow-colored') return
    for (const [, name = '', comma] of declaration.value.matchAll(/var\((--tw-[\w-]+)(,)?/g)) {
      if (!inRule.has(name)) reads.push({ name, value: declaration.toString(), hasFallback: Boolean(comma) })
    }
  })
  return reads
}

// Tailwind utilities read --tw-* variables that Tailwind's own base sets. An app without
// Tailwind has no such base, and then one missing variable voids the whole declaration.
test('every Tailwind variable a rule reads has a fallback', () => {
  const reads = variablesFromOutside()
  expect(reads.length).toBeGreaterThan(0)
  expect(reads.filter(({ hasFallback }) => !hasFallback).map(({ value }) => value)).toEqual([])
})

// Without this a shifted parent would shift its children again. A registration is global
// and the last one wins, so it must equal the one in Tailwind 4 or it breaks an app's own classes.
test('transform, ring and shadow variables do not inherit, and are registered as Tailwind 4 registers them', () => {
  const star = { syntax: '"*"', inherits: 'false' }
  const none = { ...star, 'initial-value': '0 0 #0000' }
  const registered: Record<string, Record<string, string>> = {}
  css.walkAtRules('property', (rule) => {
    const found: Record<string, string> = {}
    rule.walkDecls((declaration) => { found[declaration.prop] = declaration.value })
    registered[rule.params] = found
  })
  expect(registered).toEqual({
    '--tw-ring-color': star,
    '--tw-ring-inset': star,
    '--tw-ring-offset-color': { ...star, 'initial-value': '#fff' },
    '--tw-ring-offset-shadow': none,
    '--tw-ring-offset-width': { syntax: '"<length>"', inherits: 'false', 'initial-value': '0px' },
    '--tw-ring-shadow': none,
    '--tw-rotate': star,
    '--tw-scale-x': { ...star, 'initial-value': '1' },
    '--tw-scale-y': { ...star, 'initial-value': '1' },
    '--tw-scroll-snap-strictness': { ...star, 'initial-value': 'proximity' },
    '--tw-shadow': none,
    '--tw-translate-x': { ...star, 'initial-value': '0' },
    '--tw-translate-y': { ...star, 'initial-value': '0' },
  })
  // Numerals inherit through font-variant-numeric anyway, and content is always empty.
  const set = new Set<string>()
  css.walkDecls(/^--tw-/, ({ prop }) => { set.add(prop) })
  const open = variablesFromOutside().map(({ name }) => name).filter((name) => set.has(name) && !registered[name] && !/numeric|ordinal|slashed|content/.test(name))
  expect([...new Set(open)]).toEqual([])
})

test('no rule sets a Tailwind variable for an element that has no utility for it', () => {
  const broad: string[] = []
  css.walkDecls(/^--tw-/, ({ parent }) => {
    if (parent?.type !== 'rule') return
    const { selector } = parent as Rule
    if (!selector.includes('teal-u-') || selector.includes('[class')) broad.push(selector)
  })
  expect([...new Set(broad)]).toEqual([])
})

// A border style without a width paints the browser's 3px on every side that is not named.
test('a border on one side resets the other sides', () => {
  const oneSided = /^teal-u-border-(t|b|s|e|x|y)(-\d+)?$/
  const resets = ['teal-u-border', 'teal-u-border-0', 'teal-focus-ring']
  const open = files.flatMap((file) => stringsIn(file)
    .map((text) => text.split(/\s+/))
    .filter((names) => names.includes('teal-u-border-solid') && names.some((name) => oneSided.test(name)) && !names.some((name) => resets.includes(name)))
    .map((names) => `${file}: ${names.join(' ')}`))
  expect(open).toEqual([])
})

/** The prop classes prop-style.ts knows, written out there so the Tailwind build keeps their rules. */
function propClassMap() {
  const map = new Map<string, string>()
  const visit = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === 'propClasses' && node.initializer) {
      const object = ts.isAsExpression(node.initializer) ? node.initializer.expression : node.initializer
      if (ts.isObjectLiteralExpression(object)) {
        for (const property of object.properties) {
          if (ts.isPropertyAssignment(property) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name)) && ts.isStringLiteralLike(property.initializer)) {
            map.set(property.name.text, property.initializer.text)
          }
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(ts.createSourceFile('prop-style.ts', readFileSync(join(source, 'prop-style.ts'), 'utf8'), ts.ScriptTarget.Latest, false, ts.ScriptKind.TS))
  return map
}

// A prop writes a variable and a class reads it (prop-style.ts). Without its rule in the built
// stylesheet the prop would set a variable nothing reads and silently do nothing. Tailwind drops a
// components rule whose class it never sees written out, which is why the names are literal.
test('every prop class has a rule in the built CSS that reads the variable of the same name', () => {
  const classes = propClassMap()
  expect(classes.size).toBeGreaterThan(10)
  const declared = new Map<string, string[]>()
  css.walkRules((rule) => {
    if (!/^\.teal-prop-[\w-]+$/.test(rule.selector)) return
    const values: string[] = []
    rule.walkDecls((declaration) => { values.push(declaration.value) })
    declared.set(rule.selector.slice(1), values)
  })
  const broken = [...classes].filter(([name, className]) => className !== `teal-prop-${name}` || !(declared.get(className) ?? []).includes(`var(--teal-prop-${name})`)).map(([name]) => name)
  expect(broken).toEqual([])
})

test('a teal-prop class written in a component has a rule', () => {
  const known = classesWithRules()
  const written = files.flatMap((file) => stringsIn(file).flatMap((text) => text.split(/\s+/)).filter((word) => /^teal-(prop|app-shell)-/.test(word)).map((word) => `${file}: ${word}`))
  expect(written.length).toBeGreaterThan(10)
  expect(written.filter((entry) => !known.has(entry.split(': ')[1] ?? ''))).toEqual([])
})

test('no rule reads a teal-prop variable for a class that has none of its own, except the rows below a Masonry', () => {
  const foreign: string[] = []
  css.walkRules((rule) => {
    if (!/^\.teal-prop-[\w-]+$/.test(rule.selector)) return
    const own = `--${rule.selector.slice(1)}`
    rule.walkDecls((declaration) => {
      for (const [, name] of declaration.value.matchAll(/var\((--teal-prop-[\w-]+)/g)) if (name !== own) foreign.push(`${rule.selector} reads ${name}`)
    })
  })
  expect(foreign).toEqual(['.teal-prop-row-gap reads --teal-prop-column-gap'])
})
