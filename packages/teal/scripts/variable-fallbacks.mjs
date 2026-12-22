/**
 * Tailwind 3 sets these variables on every element of the page in its base layer.
 * Teal does not ship that layer, and a utility that reads a missing variable is void.
 */
const fallbacks = {
  '--tw-content': "''",
  '--tw-numeric-figure': '',
  '--tw-numeric-fraction': '',
  '--tw-numeric-spacing': '',
  '--tw-ordinal': '',
  '--tw-ring-color': 'transparent',
  '--tw-ring-inset': '',
  '--tw-ring-offset-color': 'transparent',
  '--tw-ring-offset-width': '0px',
  '--tw-rotate': '0',
  '--tw-scale-x': '1',
  '--tw-scale-y': '1',
  '--tw-scroll-snap-strictness': 'proximity',
  '--tw-skew-x': '0',
  '--tw-skew-y': '0',
  '--tw-slashed-zero': '',
  '--tw-translate-x': '0',
  '--tw-translate-y': '0',
}

/**
 * PostCSS plugin: give each read of a Tailwind variable its default as a fallback.
 * @type {import('postcss').Plugin}
 */
export const variableFallbacks = {
  postcssPlugin: 'teal-variable-fallbacks',
  OnceExit(root) {
    root.walkDecls((declaration) => {
      if (!declaration.value.includes('var(--tw-')) return
      const own = new Set(declaration.parent?.nodes.map((node) => node.type === 'decl' && node.prop))
      declaration.value = declaration.value.replace(/var\((--tw-[\w-]+)\)/g, (read, name) => (
        name in fallbacks && !own.has(name) ? `var(${name},${fallbacks[name]})` : read
      ))
    })
  },
}
