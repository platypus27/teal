import { forwardRef } from 'react'
import * as TogglePrimitive from '@radix-ui/react-toggle'
import { toggleClasses } from './control-classes'

export interface ToggleProps extends React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> {
  /** Control size. */
  size?: 'sm' | 'md'
}

/**
 * A two-state button that toggles a single option on or off, such as a
 * formatting choice. Renders the pressed state as `aria-pressed`.
 */
export const Toggle = forwardRef<React.ComponentRef<typeof TogglePrimitive.Root>, ToggleProps>(function Toggle(
  { className, size = 'md', ...props },
  ref,
) {
  return (
    <TogglePrimitive.Root
      ref={ref}
      className={toggleClasses(size, className)}
      {...props}
    />
  )
})
