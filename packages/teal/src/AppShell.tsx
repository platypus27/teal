import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from './cn'
import { pixels, propStyle } from './prop-style'

export const AppShell = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function AppShell(
  { className, style, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn('teal-app-shell teal-u-grid teal-u-min-h-dvh teal-u-bg-page teal-u-text-on-surface', className)}
      style={style}
      {...props}
    />
  )
})

export const AppShellHeader = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function AppShellHeader(
  { className, style, ...props },
  ref,
) {
  return (
    <header
      ref={ref}
      className={cn('teal-app-shell-header teal-glass teal-glass-bar teal-u-sticky teal-u-top-0 teal-u-z-30 teal-u-shadow-sm', className)}
      style={style}
      {...props}
    />
  )
})

export interface AppShellSidebarProps extends HTMLAttributes<HTMLElement> {
  /** Width of the sidebar column (e.g. 240 or '16rem'). */
  width?: number | string
}

export const AppShellSidebar = forwardRef<HTMLElement, AppShellSidebarProps>(function AppShellSidebar(
  { className, style, width = 256, ...props },
  ref,
) {
  const own = propStyle({ width: pixels(width) }, style)

  return (
    <aside
      ref={ref}
      className={cn('teal-app-shell-sidebar teal-u-min-w-0', own.className, className)}
      style={own.style}
      {...props}
    />
  )
})

export const AppShellMain = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function AppShellMain(
  { className, style, ...props },
  ref,
) {
  return (
    <main
      ref={ref}
      className={cn('teal-app-shell-main teal-u-min-w-0', className)}
      style={style}
      {...props}
    />
  )
})

export const AppShellFooter = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(function AppShellFooter(
  { className, style, ...props },
  ref,
) {
  return (
    <footer
      ref={ref}
      className={cn('teal-app-shell-footer teal-u-border-0 teal-u-border-t teal-u-border-solid teal-u-border-on-surface/10', className)}
      style={style}
      {...props}
    />
  )
})
