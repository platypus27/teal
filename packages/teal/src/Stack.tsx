import { forwardRef, type ElementType } from 'react'
import { cn } from './cn'
import type { PolymorphicComponent, PolymorphicProps } from './polymorphic'
import { propStyle, spacing } from './prop-style'

type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline'
type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly'

export interface StackOwnProps {
  /** Main axis direction; defaults to 'column'. */
  direction?: 'column' | 'row'
  /** Spacing between children. Numbers follow the Tailwind spacing scale (n × 0.25rem); strings are used as-is. */
  gap?: number | string
  /** Cross-axis alignment of children. */
  align?: StackAlign
  /** Main-axis distribution of children. */
  justify?: StackJustify
  /** Allows children to wrap onto multiple lines when true. */
  wrap?: boolean
}

export type StackProps<C extends ElementType = 'div'> = PolymorphicProps<C, StackOwnProps>

// Static class names so the Tailwind build can scan them.
const alignClasses: Record<StackAlign, string> = {
  start: 'teal-u-items-start',
  center: 'teal-u-items-center',
  end: 'teal-u-items-end',
  stretch: 'teal-u-items-stretch',
  baseline: 'teal-u-items-baseline',
}

const justifyClasses: Record<StackJustify, string> = {
  start: 'teal-u-justify-start',
  center: 'teal-u-justify-center',
  end: 'teal-u-justify-end',
  between: 'teal-u-justify-between',
  around: 'teal-u-justify-around',
  evenly: 'teal-u-justify-evenly',
}

const StackImpl = forwardRef<HTMLElement, StackProps<ElementType>>(function Stack(
  { as: Component = 'div', align, className, direction = 'column', gap, justify, style, wrap = false, ...props },
  ref,
) {
  const own = propStyle({ gap: spacing(gap) }, style)

  return (
    <Component
      // ElementType does not model the per-element ref; the public type carries it.
      ref={ref as never}
      className={cn(
        'teal-u-flex',
        direction === 'column' ? 'teal-u-flex-col' : 'teal-u-flex-row',
        align && alignClasses[align as StackAlign],
        justify && justifyClasses[justify as StackJustify],
        wrap && 'teal-u-flex-wrap',
        own.className,
        className,
      )}
      style={own.style}
      {...props}
    />
  )
})

/**
 * A flex layout primitive that stacks children along a single axis
 * with consistent spacing, alignment and distribution.
 */
export const Stack = StackImpl as PolymorphicComponent<'div', StackOwnProps>
