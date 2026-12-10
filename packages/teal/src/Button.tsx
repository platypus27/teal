import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import { cn } from './cn'

const secondaryActionClasses =
  'teal-u-box-border teal-u-border teal-u-border-solid teal-u-border-[color:var(--teal-border-subtle)] teal-u-bg-surface teal-u-shadow-sm [&:not(:disabled)]:hover:teal-u-border-[color:var(--teal-border-strong)] [&:not(:disabled)]:hover:teal-u-bg-surface-container-low'

const buttonVariants = cva(
  'teal-focus-ring teal-button teal-u-inline-flex teal-u-items-center teal-u-justify-center teal-u-gap-2 teal-u-whitespace-nowrap teal-u-rounded-xl teal-u-font-bold [&:not(:disabled)]:active:teal-u-scale-[0.98] disabled:teal-u-cursor-not-allowed disabled:teal-u-border-transparent disabled:teal-u-bg-on-surface/[0.12] disabled:teal-u-text-on-surface/[0.38] disabled:teal-u-shadow-none motion-reduce:teal-u-transform-none',
  {
    variants: {
      variant: {
        primary: 'teal-u-bg-primary teal-u-text-on-primary [&:not(:disabled)]:hover:teal-u-bg-primary/90',
        secondary: cn(secondaryActionClasses, 'teal-u-text-on-surface'),
        ghost: 'teal-u-text-on-surface-variant [&:not(:disabled)]:hover:teal-u-bg-surface-container-high [&:not(:disabled)]:hover:teal-u-text-on-surface',
        danger: 'teal-u-bg-error teal-u-text-on-error [&:not(:disabled)]:hover:teal-u-bg-error-dim',
      },
      size: {
        sm: 'teal-u-h-8 teal-u-px-3 teal-u-text-xs',
        md: 'teal-u-h-10 teal-u-px-5 teal-u-text-sm',
        lg: 'teal-u-h-12 teal-u-px-6 teal-u-text-base',
        // WCAG 2.5.5 / platform touch guidance: at least 44 CSS px (2.75rem) each way.
        touch: 'teal-u-h-11 teal-u-min-w-11 teal-u-px-5 teal-u-text-sm',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type ButtonVariantProps = VariantProps<typeof buttonVariants>

type NativeButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: false
  loading?: boolean
}

type ChildButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled' | 'type'> & {
  asChild: true
  disabled?: never
  loading?: never
  type?: never
}

export type ButtonProps = ButtonVariantProps & (NativeButtonProps | ChildButtonProps)

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { asChild = false, children, className, disabled, loading = false, size, type, variant, ...props },
  ref,
) {
  if (asChild && (disabled || loading)) {
    throw new Error('Button cannot combine asChild with disabled or loading')
  }

  const classes = cn(buttonVariants({ variant, size }), className)

  if (asChild) {
    return (
      <Slot ref={ref} className={classes} {...props}>
        {children}
      </Slot>
    )
  }

  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      className={classes}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <LoaderCircle aria-hidden="true" className="teal-u-size-[var(--teal-icon-sm)] teal-u-animate-spin motion-reduce:teal-u-animate-none" /> : null}
      {children}
    </button>
  )
})

const iconButtonVariants = cva(
  'teal-focus-ring teal-icon-button teal-u-inline-flex teal-u-shrink-0 teal-u-items-center teal-u-justify-center teal-u-rounded-full teal-u-text-on-surface-variant [&:not(:disabled)]:active:teal-u-scale-95 disabled:teal-u-cursor-not-allowed disabled:teal-u-border-transparent disabled:teal-u-bg-on-surface/[0.12] disabled:teal-u-text-on-surface/[0.38] disabled:teal-u-shadow-none motion-reduce:teal-u-transform-none',
  {
    variants: {
      variant: {
        ghost: '[&:not(:disabled)]:hover:teal-u-bg-surface-container-high [&:not(:disabled)]:hover:teal-u-text-on-surface',
        secondary: secondaryActionClasses,
        danger: 'teal-u-text-error [&:not(:disabled)]:hover:teal-u-bg-error/10',
      },
      size: {
        sm: 'teal-u-size-8 [&_svg]:teal-u-size-[var(--teal-icon-sm)]',
        md: 'teal-u-size-10 [&_svg]:teal-u-size-[var(--teal-icon-md)]',
        lg: 'teal-u-size-12 [&_svg]:teal-u-size-[var(--teal-icon-lg)]',
        // At least 44 CSS px (2.75rem) square with the md icon.
        touch: 'teal-u-size-11 [&_svg]:teal-u-size-[var(--teal-icon-md)]',
      },
    },
    defaultVariants: {
      variant: 'ghost',
      size: 'md',
    },
  },
)

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'>,
    VariantProps<typeof iconButtonVariants> {
  /** Accessible label applied as `aria-label`; also used as the default tooltip text. */
  label: string
  /** Replaces the icon with a spinner and disables the button while true. */
  loading?: boolean
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { children, className, disabled, label, loading = false, size, title, type = 'button', variant, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      title={title ?? label}
      className={cn(iconButtonVariants({ variant, size }), className)}
      {...props}
    >
      {loading ? (
        <LoaderCircle aria-hidden="true" className="teal-u-animate-spin motion-reduce:teal-u-animate-none" />
      ) : (
        children
      )}
    </button>
  )
})

export { buttonVariants, iconButtonVariants }
