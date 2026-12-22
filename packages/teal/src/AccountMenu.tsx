import { forwardRef, useRef, type ReactNode } from 'react'
import * as MenuPrimitive from '@radix-ui/react-dropdown-menu'
import { Avatar } from './Avatar'
import { cn } from './cn'
import { popupClasses, popupPlacement, rowSeparatorClasses } from './layer-classes'
import { MenuItems, type MenuItem } from './menu-items'

export interface AccountMenuAction {
  /** Visible label. The product words it to say exactly which session ends. */
  label: ReactNode
  /**
   * Called when the action is selected. Sign-out actions replace the
   * surface (a full navigation on success, an error state on failure), so
   * the menu skips its usual restore of focus to the trigger for them.
   */
  onSelect: () => void
}

export interface AccountMenuUser {
  /** Display name used for the trigger, menu header, and avatar fallback. */
  name: string
  /** Secondary line shown under the name, such as an email address. */
  email?: string
  /** Avatar image URL; falls back to initials when missing. */
  avatarUrl?: string
}

export interface AccountMenuProps {
  /** Horizontal alignment of the menu relative to the trigger. */
  align?: 'start' | 'center' | 'end'
  /** Sign-out that ends only the current application session. */
  appSignOut?: AccountMenuAction
  className?: string
  /** Additional product-supplied items rendered above the sign-out actions. */
  items?: MenuItem[]
  /** Accessible name for the menu. */
  label?: string
  /** Sign-out that ends the shared single-sign-on session. */
  ssoSignOut?: AccountMenuAction
  /** Signed-in household identity shown in the trigger and menu header. */
  user: AccountMenuUser
}

export const AccountMenu = forwardRef<HTMLDivElement, AccountMenuProps>(function AccountMenu(
  { align = 'end', appSignOut, className, items = [], label, ssoSignOut, user },
  ref,
) {
  // Set when a sign-out action runs: that action replaces the surface, so
  // the menu's close must not restore focus to the trigger over whatever
  // the product renders next.
  const actionReplacedSurfaceRef = useRef(false)
  const runSurfaceReplacing = (onSelect: () => void) => () => {
    actionReplacedSurfaceRef.current = true
    onSelect()
  }
  const signOuts: MenuItem[] = [
    ...(appSignOut ? [{ id: 'teal-app-sign-out', label: appSignOut.label, onSelect: runSurfaceReplacing(appSignOut.onSelect) }] : []),
    ...(ssoSignOut ? [{ id: 'teal-sso-sign-out', label: ssoSignOut.label, onSelect: runSurfaceReplacing(ssoSignOut.onSelect), variant: 'danger' as const }] : []),
  ].map((item, index) => ({ ...item, separatorBefore: index === 0 && items.length > 0 }))
  return (
    <MenuPrimitive.Root modal={false}>
      <MenuPrimitive.Trigger
        aria-label={user.name}
        className="teal-focus-ring teal-u-inline-flex teal-u-cursor-default teal-u-items-center teal-u-rounded-full"
      >
        <Avatar size="sm" name={user.name} {...(user.avatarUrl !== undefined ? { src: user.avatarUrl } : {})} />
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Content
          ref={ref}
          align={align}
          {...popupPlacement}
          aria-label={label}
          onCloseAutoFocus={(event) => {
            if (!actionReplacedSurfaceRef.current) return
            actionReplacedSurfaceRef.current = false
            event.preventDefault()
          }}
          className={cn(
            popupClasses,
            'teal-u-min-w-48 teal-u-max-w-[calc(100vw-1rem)] teal-u-p-[5px]',
            className,
          )}
        >
          <MenuPrimitive.Label className="teal-u-px-3 teal-u-py-2">
            <span className="teal-u-block teal-u-truncate teal-u-text-sm teal-u-font-semibold">{user.name}</span>
            {user.email ? (
              <span className="teal-u-block teal-u-truncate teal-u-text-xs teal-u-text-on-surface-variant">{user.email}</span>
            ) : null}
          </MenuPrimitive.Label>
          <MenuPrimitive.Separator className={rowSeparatorClasses} />
          <MenuItems items={[...items, ...signOuts]} Item={MenuPrimitive.Item} Separator={MenuPrimitive.Separator} />
        </MenuPrimitive.Content>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  )
})
