import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

export interface RestoreFocusOptions {
  /** Called when focus is about to move on close; `event.preventDefault()` skips every restore. */
  onCloseAutoFocus?: ((event: Event) => void) | undefined
  /** Return focus to the element that had it when the dialog opened. */
  restoreFocus?: boolean | undefined
  /** Explicit element to focus on close; wins over the opener. */
  restoreFocusRef?: RefObject<HTMLElement | null> | undefined
}

const FOCUSABLE = 'button, a[href], input, select, textarea, summary, [tabindex]'

// Safari and Firefox on macOS do not focus a button when it is clicked, so a
// dialog opened by a mouse press sees document.body as the active element. The
// last pressed control stands in for it. One shared listener serves every
// mounted dialog; it is cleared by the next key press, which moves the user
// back to keyboard focus tracking.
let lastPressed: Element | null = null
let listeners = 0

function onPointerDown(event: Event) {
  lastPressed = event.target instanceof Element ? event.target : null
}

function onKeyDown() {
  lastPressed = null
}

function trackPressedElement() {
  if (listeners++ === 0) {
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown, true)
  }
  return () => {
    if (--listeners === 0) {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
      lastPressed = null
    }
  }
}

/** True when `focus()` on the element would land: in the document, enabled, not hidden or inert. */
export function canReceiveFocus(element: HTMLElement | null | undefined): element is HTMLElement {
  if (!element?.isConnected) return false
  if ((element as HTMLButtonElement).disabled) return false
  if (element.closest('[hidden], [inert]')) return false
  return typeof element.checkVisibility === 'function' ? element.checkVisibility() : true
}

function findOpener(): HTMLElement | null {
  const active = document.activeElement
  if (active instanceof HTMLElement && active !== document.body) return active
  const pressed = lastPressed?.closest(FOCUSABLE)
  return pressed instanceof HTMLElement ? pressed : null
}

/**
 * Renders nothing; records the opener in its layout effect. Place it inside the
 * Radix Portal before the content: layout effects run in tree order, so it runs
 * before an `autoFocus` child takes focus during commit (Radix's own
 * `onOpenAutoFocus` is skipped in that case) and on every open, since the
 * portal content mounts and unmounts with each one.
 */
export function RestoreFocusCapture({ capture }: { capture: () => void }) {
  useLayoutEffect(() => {
    capture()
  }, [capture])
  return null
}

/**
 * Radix Dialog and AlertDialog return focus only to a Trigger, which a
 * state-driven dialog does not have and which may be unmounted by the time the
 * dialog closes. Resolution order on close: the caller's `onCloseAutoFocus`
 * (preventDefault ends it), `restoreFocusRef`, the opener captured when the
 * dialog opened, then Radix's own default. Targets that cannot take focus (gone,
 * hidden, inert, disabled) are skipped, so a stale target never swallows the
 * fallback.
 */
export function useRestoreFocus({ onCloseAutoFocus, restoreFocus = true, restoreFocusRef }: RestoreFocusOptions) {
  const opener = useRef<HTMLElement | null>(null)

  useEffect(() => (restoreFocus ? trackPressedElement() : undefined), [restoreFocus])

  const captureOpener = useCallback(() => {
    opener.current = restoreFocus ? findOpener() : null
  }, [restoreFocus])

  const onCloseFocus = useCallback(
    (event: Event) => {
      onCloseAutoFocus?.(event)
      const remembered = opener.current
      opener.current = null
      if (event.defaultPrevented) return
      const target = [restoreFocusRef?.current, restoreFocus ? remembered : null].find(canReceiveFocus)
      if (!target) return
      event.preventDefault()
      target.focus()
    },
    [onCloseAutoFocus, restoreFocus, restoreFocusRef],
  )

  return { captureOpener, onCloseAutoFocus: onCloseFocus }
}
