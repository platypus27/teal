import { forwardRef, type ReactElement, type ReactNode } from 'react'
import * as MenuPrimitive from '@radix-ui/react-dropdown-menu'
import { cn } from './cn'
import { popupClasses, popupPlacement, rowClasses, rowHighlightClasses, rowSeparatorClasses } from './layer-classes'

export interface AppSwitcherItem {
  /** Marks the application the person is currently using. */
  current?: boolean
  /** URL the application item navigates to. */
  href: string
  /** Icon rendered before the label. */
  icon?: ReactNode
  /** Unique identifier for the application. */
  id: string
  /** Visible application label. */
  label: ReactNode
}

export interface AppSwitcherProps {
  /** Horizontal alignment of the switcher relative to the trigger. */
  align?: 'start' | 'center' | 'end'
  /** Applications to show. The caller filters by entitlement first; the switcher renders only what it is given. */
  apps: AppSwitcherItem[]
  className?: string
  /** Marks the Home destination as the application the person is currently using. */
  homeCurrent?: boolean
  /** URL of the explicit Home destination. */
  homeHref: string
  /** Visible label of the Home destination. */
  homeLabel: ReactNode
  /** Accessible name for the switcher menu. */
  label?: string
  /** Called with the application id, or 'home', when a destination is selected. */
  onNavigate?: (id: string) => void
  /** Element that opens the switcher; receives trigger props automatically. */
  trigger: ReactElement
}

const itemClasses = (current: boolean | undefined) =>
  cn(
    'teal-focus-ring teal-focus-inset',
    rowClasses,
    rowHighlightClasses,
    // The current application keeps a solid base, like the active item of a rail.
    current && 'teal-u-bg-primary-container teal-u-font-semibold teal-u-text-primary',
  )

export const AppSwitcher = forwardRef<HTMLDivElement, AppSwitcherProps>(function AppSwitcher(
  { align = 'end', apps, className, homeCurrent = false, homeHref, homeLabel, label, onNavigate, trigger },
  ref,
) {
  return (
    <MenuPrimitive.Root modal={false}>
      <MenuPrimitive.Trigger asChild>{trigger}</MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          ref={ref}
          align={align}
          {...popupPlacement}
          aria-label={label}
          className={cn(
            popupClasses,
            'teal-u-min-w-48 teal-u-p-[5px]',
            className,
          )}
        >
          <MenuPrimitive.Item asChild onSelect={() => onNavigate?.('home')}>
            <a className={itemClasses(homeCurrent)} href={homeHref} {...(homeCurrent ? { 'aria-current': 'page' as const } : {})}>
              {homeLabel}
            </a>
          </MenuPrimitive.Item>
          {apps.length > 0 ? (
            <MenuPrimitive.Separator className={rowSeparatorClasses} />
          ) : null}
          {apps.map((app) => (
            <MenuPrimitive.Item key={app.id} asChild onSelect={() => onNavigate?.(app.id)}>
              <a
                className={itemClasses(app.current)}
                href={app.href}
                {...(app.current ? { 'aria-current': 'page' as const } : {})}
              >
                {app.icon ? (
                  <span className="teal-u-shrink-0 [&_svg]:teal-u-size-[var(--teal-icon-sm)]">{app.icon}</span>
                ) : null}
                {app.label}
              </a>
            </MenuPrimitive.Item>
          ))}
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  )
})
