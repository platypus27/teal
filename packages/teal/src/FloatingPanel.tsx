import { forwardRef, useId, type KeyboardEvent, type ReactNode } from 'react'
import { useControllableState } from './use-controllable-state'
import { X } from 'lucide-react'
import { IconButton } from './Button'
import { cn } from './cn'
import { layerRuleClasses, panelClasses } from './layer-classes'
import { propStyle } from './prop-style'

const anchorClasses = {
  'top-left': 'teal-u-start-4 teal-u-top-4',
  'top-right': 'teal-u-end-4 teal-u-top-4',
  'bottom-left': 'teal-u-bottom-4 teal-u-start-4',
  'bottom-right': 'teal-u-bottom-4 teal-u-end-4',
}

export interface FloatingPanelProps {
  /** Viewport corner the panel is anchored to. */
  anchor?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  /** Body content of the panel. */
  children: ReactNode
  className?: string
  /** Accessible label for the close button. */
  closeLabel?: string
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean
  /** Action area rendered at the bottom of the panel. */
  footer?: ReactNode
  /** Called when the panel opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** Controlled open state. */
  open?: boolean
  /** Title rendered in the header; also the accessible name of the panel. */
  title: ReactNode
  /** Width of the panel surface. */
  width?: string
}

export const FloatingPanel = forwardRef<HTMLDivElement, FloatingPanelProps>(function FloatingPanel(
  {
    anchor = 'bottom-right',
    children,
    className,
    closeLabel = 'Close',
    defaultOpen,
    footer,
    onOpenChange,
    open,
    title,
    width = 'min(22rem,calc(100vw - 2rem))',
  },
  ref,
) {
  const [isOpen, setInternalOpen] = useControllableState(open, defaultOpen ?? false)
  const titleId = useId()

  function setOpen(next: boolean) {
    setInternalOpen(next)
    onOpenChange?.(next)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.stopPropagation()
      setOpen(false)
    }
  }

  if (!isOpen) return null

  const own = propStyle({ width })

  // Non-modal panel: the page stays interactive and focus is not trapped.
  return (
    <div
      ref={ref}
      role="dialog"
      aria-labelledby={titleId}
      data-anchor={anchor}
      onKeyDown={handleKeyDown}
      style={own.style}
      className={cn(
        panelClasses,
        own.className,
        'teal-u-fixed teal-u-z-[var(--teal-z-overlay)] teal-u-flex teal-u-max-h-[calc(100dvh-2rem)] teal-u-flex-col teal-u-rounded-2xl',
        anchorClasses[anchor],
        className,
      )}
    >
      <div className={cn(layerRuleClasses, 'teal-u-flex teal-u-shrink-0 teal-u-items-center teal-u-justify-between teal-u-gap-2 teal-u-border-b teal-u-py-3 teal-u-ps-4 teal-u-pe-2')}>
        <h2 id={titleId} className="teal-u-font-headline teal-u-text-sm teal-u-font-bold teal-u-text-on-surface">
          {title}
        </h2>
        <IconButton label={closeLabel} size="sm" onClick={() => setOpen(false)}>
          <X />
        </IconButton>
      </div>
      <div className="teal-u-flex-1 teal-u-overflow-y-auto teal-u-p-4">{children}</div>
      {footer ? (
        <div className={cn(layerRuleClasses, 'teal-u-flex teal-u-shrink-0 teal-u-flex-col-reverse teal-u-gap-2 teal-u-border-t teal-u-p-4 sm:teal-u-flex-row sm:teal-u-justify-end')}>
          {footer}
        </div>
      ) : null}
    </div>
  )
})
