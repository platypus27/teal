import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import postcss, { type Root } from 'postcss'
import selectorParser from 'postcss-selector-parser'
import tailwindcss from 'tailwindcss'
import ts from 'typescript'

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

/** The stylesheet, made from the same input and config as the package build. */
async function builtCss() {
  const input = join(source, 'styles.css')
  return (await postcss([tailwindcss(join(root, 'tailwind.internal.js'))]).process(readFileSync(input, 'utf8'), { from: input })).root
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

// Tailwind utilities read --tw-* variables that Tailwind's own base sets. An app without
// Tailwind has no such base, and then one missing variable voids the whole declaration.
test('every Tailwind variable a rule reads has a default in the built CSS', () => {
  const defaults = new Set<string>()
  css.walkAtRules('layer', (layer) => layer.walkDecls(/^--tw-/, (declaration) => { defaults.add(declaration.prop) }))
  const missing = new Set<string>()
  css.walkDecls((declaration) => {
    const inRule = new Set<string>()
    declaration.parent?.each((node) => { if (node.type === 'decl') inRule.add(node.prop) })
    for (const [, name = ''] of declaration.value.matchAll(/var\((--tw-[\w-]+)\)/g)) {
      if (!defaults.has(name) && !inRule.has(name)) missing.add(name)
    }
  })
  expect([...missing].sort()).toEqual([])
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
