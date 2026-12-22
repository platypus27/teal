import { cn } from './cn'

/** One on and off control, alone (Toggle) or in a group (ToggleGroupItem). */
export function toggleClasses(size: 'sm' | 'md', className?: string) {
  return cn(
    'teal-focus-ring teal-u-inline-flex teal-u-items-center teal-u-justify-center teal-u-gap-1.5 teal-u-rounded-xl teal-u-border teal-u-border-solid teal-u-border-strong teal-u-bg-control teal-u-font-semibold teal-u-text-on-surface-variant hover:teal-u-bg-control-hover hover:teal-u-text-on-surface disabled:teal-u-pointer-events-none disabled:teal-u-opacity-55 data-[state=on]:teal-u-border-primary data-[state=on]:teal-u-bg-primary/10 data-[state=on]:teal-u-text-primary',
    size === 'sm' ? 'teal-u-h-8 teal-u-px-2.5 teal-u-text-xs' : 'teal-u-h-9 teal-u-px-3 teal-u-text-sm',
    className,
  )
}

/** The empty part of a track, for sliders and meters. It shows on a card and on a page, light and dark. */
export const trackClasses = 'teal-track teal-u-bg-on-surface/[0.16]'
