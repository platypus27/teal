import { forwardRef, type HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from './cn'

const badgeVariants = cva(
  'teal-u-box-border teal-u-inline-flex teal-u-items-center teal-u-gap-1.5 teal-u-rounded-full teal-u-border teal-u-border-solid teal-u-border-transparent teal-u-px-[calc(0.625rem-1px)] teal-u-py-[calc(0.25rem-1px)] teal-u-text-xs teal-u-font-semibold teal-u-leading-none',
  {
    variants: {
      variant: {
        neutral: 'teal-tint teal-u-text-on-surface-variant',
        info: 'teal-tint teal-u-text-secondary',
        success: 'teal-tint teal-u-text-tertiary',
        warning: 'teal-tint teal-u-text-warning',
        danger: 'teal-tint teal-u-text-error',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
)

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge({ className, variant, ...props }, ref) {
  return <span ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />
})

export { badgeVariants }
