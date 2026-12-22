import { forwardRef, type ReactElement, type ReactNode } from 'react'
import * as HoverCardPrimitive from '@radix-ui/react-hover-card'
import * as PopoverPrimitive from '@radix-ui/react-popover'
import { cn } from './cn'
import { popupClasses, popupPlacement } from './layer-classes'

export interface PopoverProps {
  /** Horizontal alignment of the content relative to the trigger. */
  align?: 'start' | 'center' | 'end'
  /** Content rendered inside the popover surface. */
  children: ReactNode
  className?: string
  /** Delay in milliseconds before the surface closes after the pointer leaves (hover mode only). */
  closeDelay?: number
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  /** Accessible name for the dialog-like popover surface. */
  label: string
  /** Called when the popover opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Controlled open state. */
  open?: boolean
  /** Delay in milliseconds before the surface opens on hover (hover mode only). */
  openDelay?: number
  /** How the popover opens: on trigger click, or on hover and keyboard focus. */
  openOn?: 'click' | 'hover'
  /** Side of the trigger the content opens on. */
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** Element that toggles the popover; receives trigger props automatically. */
  trigger: ReactElement
}

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  {
    align = 'center',
    children,
    className,
    closeDelay,
    defaultOpen,
    label,
    onOpenChange,
    open,
    openDelay,
    openOn = 'click',
    side = 'bottom',
    trigger,
  },
  ref,
) {
  if (openOn === 'hover') {
    return (
      <HoverCardPrimitive.Root
        {...(open !== undefined ? { open } : {})}
        {...(defaultOpen !== undefined ? { defaultOpen } : {})}
        {...(onOpenChange ? { onOpenChange } : {})}
        {...(openDelay !== undefined ? { openDelay } : {})}
        {...(closeDelay !== undefined ? { closeDelay } : {})}
      >
        <HoverCardPrimitive.Trigger asChild>{trigger}</HoverCardPrimitive.Trigger>
        <HoverCardPrimitive.Portal>
          <HoverCardPrimitive.Content
            ref={ref}
            aria-label={label}
            align={align}
            side={side}
            {...popupPlacement}
            className={cn(
              popupClasses,
              'teal-u-max-w-xs teal-u-p-4',
              className,
            )}
          >
            {children}
          </HoverCardPrimitive.Content>
        </HoverCardPrimitive.Portal>
      </HoverCardPrimitive.Root>
    )
  }

  return (
    <PopoverPrimitive.Root
      {...(open !== undefined ? { open } : {})}
      {...(defaultOpen !== undefined ? { defaultOpen } : {})}
      {...(onOpenChange ? { onOpenChange } : {})}
    >
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          ref={ref}
          aria-label={label}
          align={align}
          side={side}
          {...popupPlacement}
          className={cn(
            popupClasses,
            'teal-u-w-[min(24rem,calc(100vw-2rem))] teal-u-p-4',
            className,
          )}
        >
          {children}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
})
