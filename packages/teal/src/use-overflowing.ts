import { useCallback, useRef, useState } from 'react'

/** Reports when the observed element's content overflows horizontally, so it can take keyboard focus and scroll. */
export function useOverflowing<Content extends Element>() {
  const [overflowing, setOverflowing] = useState(false)
  const observerRef = useRef<ResizeObserver | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const contentRef = useRef<Content | null>(null)

  const observe = useCallback(() => {
    observerRef.current?.disconnect()
    observerRef.current = null
    const viewport = viewportRef.current
    if (!viewport) return

    const measure = () => setOverflowing(viewport.scrollWidth - viewport.clientWidth > 1)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    observerRef.current = new ResizeObserver(measure)
    observerRef.current.observe(viewport)
    if (contentRef.current) observerRef.current.observe(contentRef.current)
  }, [])

  const setViewportRef = useCallback((node: HTMLDivElement | null) => {
    viewportRef.current = node
    observe()
  }, [observe])
  const setContentRef = useCallback((node: Content | null) => {
    contentRef.current = node
    observe()
  }, [observe])

  return [overflowing, setViewportRef, setContentRef] as const
}
