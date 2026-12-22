import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { CheckCircle2, CircleAlert, Info, TriangleAlert, X } from 'lucide-react'
import { IconButton } from './Button'
import { cn } from './cn'

const alertVariants = cva('teal-u-box-border teal-u-flex teal-u-items-start teal-u-gap-3 teal-u-border teal-u-border-solid teal-u-text-sm teal-u-text-on-surface', {
  variants: {
    variant: {
      neutral: '',
      info: '',
      success: '',
      warning: '',
      danger: '',
    },
    appearance: {
      // A solid card: the status colour lives in the icon tile.
      surface: 'teal-raised-surface teal-u-bg-card teal-u-p-3.5',
      banner: 'teal-u-w-full teal-u-rounded-xl teal-u-border-transparent teal-u-p-4 sm:teal-u-px-5',
      callout: 'teal-u-rounded-2xl teal-u-border-transparent teal-u-p-4',
    },
  },
  compoundVariants: [
    { appearance: ['banner', 'callout'], variant: 'neutral', class: 'teal-tint' },
    { appearance: ['banner', 'callout'], variant: 'info', class: 'teal-tint teal-tint-info' },
    { appearance: ['banner', 'callout'], variant: 'success', class: 'teal-tint teal-tint-success' },
    { appearance: ['banner', 'callout'], variant: 'warning', class: 'teal-tint teal-tint-warning' },
    { appearance: ['banner', 'callout'], variant: 'danger', class: 'teal-tint teal-tint-danger' },
  ],
  defaultVariants: { variant: 'info', appearance: 'surface' },
})

type AlertVariant = NonNullable<VariantProps<typeof alertVariants>['variant']>

const variantIcons: Record<AlertVariant, typeof Info> = {
  neutral: Info,
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: CircleAlert,
}

const variantIconClasses: Record<AlertVariant, string> = {
  neutral: 'teal-u-text-on-surface-variant',
  info: 'teal-u-text-secondary',
  success: 'teal-u-text-tertiary',
  warning: 'teal-u-text-warning',
  danger: 'teal-u-text-error',
}

const variantAccentClasses: Record<AlertVariant, string> = {
  neutral: 'teal-u-border-s-outline',
  info: 'teal-u-border-s-secondary',
  success: 'teal-u-border-s-tertiary',
  warning: 'teal-u-border-s-warning',
  danger: 'teal-u-border-s-error',
}

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, VariantProps<typeof alertVariants> {
  /** Optional action (for example a Button) rendered at the trailing edge, before the dismiss button. */
  action?: ReactNode
  /** Shows the variant-colored left accent bar. Defaults to true for the callout appearance, off otherwise. */
  accent?: boolean
  /** Icon override; defaults to the variant's standard icon. Always hidden from assistive technology. Not rendered for the banner appearance. */
  icon?: ReactNode
  /** Renders a dismiss button and calls this when it is pressed. */
  onDismiss?: () => void
  /** Bold leading text of the alert. */
  title?: ReactNode
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { accent, action, appearance, children, className, icon, onDismiss, title, variant, ...props },
  ref,
) {
  const resolvedVariant = variant ?? 'info'
  const resolvedAppearance = appearance ?? 'surface'
  const resolvedAccent = accent ?? resolvedAppearance === 'callout'
  const VariantIcon = variantIcons[resolvedVariant]
  return (
    <div
      ref={ref}
      role={resolvedAppearance === 'callout' ? undefined : resolvedVariant === 'danger' ? 'alert' : 'status'}
      className={cn(
        alertVariants({ appearance: resolvedAppearance, variant: resolvedVariant }),
        resolvedAccent && cn('teal-u-border-s-4', variantAccentClasses[resolvedVariant]),
        className,
      )}
      {...props}
    >
      {resolvedAppearance === 'banner' ? null : (
        <span aria-hidden="true" className={cn('teal-tint teal-icon-tile [&_svg]:teal-u-size-[1.125rem]', variantIconClasses[resolvedVariant])}>
          {icon ?? <VariantIcon />}
        </span>
      )}
      <div
        className={cn(
          'teal-u-min-w-0 teal-u-flex-1 teal-u-break-words',
          // One line sits level with the icon tile, and more lines start beside it, however tall the alert gets.
          resolvedAppearance === 'banner' ? 'teal-u-self-center' : 'teal-u-flex teal-u-min-h-8 teal-u-flex-col teal-u-justify-center',
        )}
      >
        {title ? <p className="teal-u-m-0 teal-u-font-semibold">{title}</p> : null}
        {children ? <div className={cn('teal-u-leading-relaxed teal-u-text-on-surface-variant', title && 'teal-u-mt-0.5')}>{children}</div> : null}
      </div>
      {action ? <div className="teal-u-shrink-0">{action}</div> : null}
      {onDismiss ? (
        <IconButton label="Dismiss" size="sm" variant="ghost" className="-teal-u-me-1" onClick={onDismiss}>
          <X />
        </IconButton>
      ) : null}
    </div>
  )
})

export { alertVariants }
