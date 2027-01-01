import postcss from 'postcss'

/**
 * An app class has to beat a Teal rule whatever the rule's weight, state, breakpoint or place in the
 * page. The browser ranks every declaration in a cascade layer below every declaration outside one,
 * whatever the selectors say, so all of Teal's rules go into one layer.
 *
 * `teal` holds the components, the utilities and the tokens. `teal-base` is named first so that the
 * two files that ship beside the stylesheet (base.css) sit below it, and an app that uses layers
 * has one order to write: its resets, then teal-base, then teal, then itself.
 */
export const LAYER = 'teal'
export const BASE_LAYER = 'teal-base'
const ORDER = `${BASE_LAYER},${LAYER}`

/** At-rules that name something for the whole page. A layer would change nothing about them. */
const GLOBAL = new Set(['property', 'keyframes', 'font-face', 'counter-style', 'font-feature-values'])
/** At-rules that must come before any rule, and so before the layer too. */
const HEAD = new Set(['charset', 'import'])

/** A declaration, rule or at-rule built without whitespace, the way the minified input is. */
const compact = { before: '', between: '', after: '' }

/**
 * Take the !important declarations out of `container` and return them in a copy of it, with every
 * enclosing rule and at-rule, so they keep their selector and their media query.
 * An important declaration in a layer beats an important one outside it (the order of layers is
 * reversed for important declarations), which would take from an app the ability to win over
 * Teal's accessibility overrides with a rule of its own. Left outside, they lose to nothing an app
 * writes that is also important, and nothing an app writes that is not important beats them.
 */
function takeImportant(container) {
  const taken = container.clone()
  taken.removeAll()
  for (const child of [...container.nodes]) {
    if (child.type === 'decl') {
      if (child.important) taken.append(child.clone()) && child.remove()
    } else if (child.type === 'rule' || (child.type === 'atrule' && child.nodes && !GLOBAL.has(child.name))) {
      const inner = takeImportant(child)
      if (inner) taken.append(inner)
      if (!child.nodes.length) child.remove()
    }
  }
  return taken.nodes.length ? taken : null
}

/**
 * PostCSS plugin: the last step of the stylesheet. Puts every rule in the layer `teal`, except what
 * is global by name (@property, @keyframes, @font-face) and the important declarations.
 * @type {import('postcss').Plugin}
 */
export const cascadeLayer = {
  postcssPlugin: 'teal-cascade-layer',
  OnceExit(root) {
    if (root.some((node) => node.type === 'atrule' && node.name === 'layer' && node.nodes && node.params === LAYER)) return
    const head = []
    const global = []
    const layered = []
    const important = []
    let seenRule = false
    root.each((node) => {
      if (node.type === 'atrule' && HEAD.has(node.name)) head.push(node)
      else if (node.type === 'atrule' && GLOBAL.has(node.name)) global.push(node)
      else if (node.type === 'comment' && !seenRule) head.push(node)
      else {
        seenRule = true
        const taken = node.nodes ? takeImportant(node) : null
        if (taken) important.push(taken)
        if (node.nodes && !node.nodes.length) return
        layered.push(node)
      }
    })
    root.removeAll()
    for (const node of head) root.append(node)
    root.append(postcss.atRule({ name: 'layer', params: ORDER, raws: { before: '', afterName: ' ', between: '' } }))
    for (const node of global) root.append(node)
    const layer = postcss.atRule({ name: 'layer', params: LAYER, nodes: [], raws: { before: '', afterName: ' ', ...compact } })
    for (const node of layered) layer.append(node)
    root.append(layer)
    for (const node of important) root.append(node)
  },
}

/**
 * A stylesheet that ships by itself (tokens.css, base.css): the same file, in `layer`, with the
 * order of the Teal layers in front so it holds wherever the file is loaded first.
 * @param {string} css
 * @param {string} layer
 */
export function layerFile(css, layer) {
  const root = postcss.parse(css)
  const imports = []
  for (const node of [...root.nodes]) {
    if (node.type === 'atrule' && HEAD.has(node.name)) { imports.push(`${node.toString()};`); node.remove() }
  }
  const body = root.toString().trim()
  return `@layer ${BASE_LAYER}, ${LAYER};\n${imports.map((line) => `${line}\n`).join('')}@layer ${layer} {\n${body}\n}\n`
}
