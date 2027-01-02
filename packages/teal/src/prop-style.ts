import type { CSSProperties } from 'react'

/** Numbers follow the Tailwind spacing scale (n x 0.25rem); strings are used as-is. */
export function spacing(value: number | string | undefined) {
  return typeof value === 'number' ? `${value * 0.25}rem` : value
}

/** Numbers are pixels; strings are used as-is. */
export function pixels(value: number | string | undefined) {
  return typeof value === 'number' ? `${value}px` : value
}

// Written out, not built from the name, so the Tailwind build sees them and keeps their rules in styles.css.
const propClasses = {
  gap: 'teal-prop-gap',
  columns: 'teal-prop-columns',
  'column-count': 'teal-prop-column-count',
  'column-width': 'teal-prop-column-width',
  'column-gap': 'teal-prop-column-gap',
  m: 'teal-prop-m',
  mx: 'teal-prop-mx',
  my: 'teal-prop-my',
  p: 'teal-prop-p',
  px: 'teal-prop-px',
  py: 'teal-prop-py',
  width: 'teal-prop-width',
  height: 'teal-prop-height',
  'max-width': 'teal-prop-max-width',
  'max-height': 'teal-prop-max-height',
  top: 'teal-prop-top',
  'flex-basis': 'teal-prop-flex-basis',
} as const

export type PropName = keyof typeof propClasses

/**
 * A prop that sets a style property must not write that property inline: an inline declaration beats
 * every class, so the app's class could never change it. The prop sets a variable and a class
 * (`teal-prop-<name>`, in styles.css) reads it, so the component's own rule sits in its cascade layer
 * and an app's class wins.
 *
 * The class and the variable are added together, and only for a value that is given. A custom
 * property is inherited, so an element with the variable but no class would pass it on to a nested
 * element; an element with the class but no variable would read its parent's. With both or neither,
 * a nested component without the prop never sees its parent's value.
 *
 * The caller's `style` comes last, so it still works.
 */
export function propStyle(values: Partial<Record<PropName, string | undefined>>, style?: CSSProperties) {
  const classes: string[] = []
  const variables: Record<string, string> = {}
  for (const [name, value] of Object.entries(values) as [PropName, string | undefined][]) {
    if (value === undefined || value === '') continue
    classes.push(propClasses[name])
    variables[`--teal-prop-${name}`] = value
  }
  return {
    className: classes.join(' '),
    style: classes.length > 0 || style ? ({ ...variables, ...style } as CSSProperties) : undefined,
  }
}
