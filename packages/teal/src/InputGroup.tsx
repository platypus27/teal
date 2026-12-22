import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from './cn'

export interface InputAddonProps extends HTMLAttributes<HTMLSpanElement> {
  /** Which end of the input the addon attaches to. */
  position: 'leading' | 'trailing'
}

export const InputAddon = forwardRef<HTMLSpanElement, InputAddonProps>(function InputAddon(
  { className, position, ...props },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cn(
        'teal-u-inline-flex teal-u-shrink-0 teal-u-items-center teal-u-border-solid teal-u-border-strong teal-u-bg-surface-container-high teal-u-px-3 teal-u-text-sm teal-u-font-medium teal-u-text-on-surface-variant',
        position === 'leading' ? 'teal-u-border-e' : 'teal-u-border-s',
        className,
      )}
      {...props}
    />
  )
})

export type InputGroupProps = HTMLAttributes<HTMLDivElement>

export const InputGroup = forwardRef<HTMLDivElement, InputGroupProps>(function InputGroup(
  { children, className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        'teal-input-group teal-u-flex teal-u-w-full teal-u-items-stretch teal-u-overflow-hidden teal-u-rounded-xl teal-u-border teal-u-border-solid teal-u-border-strong teal-u-bg-surface teal-u-transition-[border-color,box-shadow] teal-u-duration-[var(--teal-motion-fast)] teal-u-ease-out hover:teal-u-border-outline focus-within:teal-u-border-primary motion-reduce:teal-u-transition-none',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
})
