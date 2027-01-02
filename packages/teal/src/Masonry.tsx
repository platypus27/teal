import { Children, forwardRef, type ElementType } from 'react'
import { cn } from './cn'
import type { PolymorphicComponent, PolymorphicProps } from './polymorphic'
import { pixels, propStyle, spacing } from './prop-style'

export interface MasonryOwnProps {
  /** Fixed column count; defaults to 2. Ignored when `minColumnWidth` is set. */
  columns?: number
  /** Gap between columns and stacked items. Numbers follow the Tailwind spacing scale (n × 0.25rem); strings are used as-is. A class that sets `column-gap` changes the columns only; the space between stacked items follows this prop. */
  gap?: number | string
  /** Minimum column width (e.g. '16rem' or 256 for pixels); enables responsive auto-filling columns. */
  minColumnWidth?: number | string
}

export type MasonryProps<C extends ElementType = 'div'> = PolymorphicProps<C, MasonryOwnProps>

const MasonryImpl = forwardRef<HTMLElement, MasonryProps<ElementType>>(function Masonry(
  { as: Component = 'div', children, className, columns = 2, gap = 4, minColumnWidth, style, ...props },
  ref,
) {
  // The gap is always set, so the wrappers below never read a gap from an outer Masonry.
  const own = propStyle(
    {
      'column-count': minColumnWidth !== undefined ? undefined : String(columns),
      'column-width': pixels(minColumnWidth),
      'column-gap': spacing(gap) || spacing(4),
    },
    style,
  )

  return (
    <Component
      // ElementType does not model the per-element ref; the public type carries it.
      ref={ref as never}
      className={cn(own.className, className) || undefined}
      style={own.style}
      {...props}
    >
      {/* Items fill down each column, so every child is wrapped to keep it out of column breaks. */}
      {Children.map(children, (child) => (
        <div className="teal-u-break-inside-avoid teal-prop-row-gap">{child}</div>
      ))}
    </Component>
  )
})

/**
 * A CSS-columns masonry layout: items flow down each column before
 * continuing in the next, so unequal heights pack without row gaps.
 */
export const Masonry = MasonryImpl as PolymorphicComponent<'div', MasonryOwnProps>
