import { forwardRef, type HTMLAttributes } from 'react'
import { Avatar } from './Avatar'
import { cn } from './cn'

export interface AvatarGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Names to render as avatars, in order. */
  names: string[]
  /** Maximum number of avatars shown before collapsing the rest into a count bubble. */
  max?: number
  /** Avatar size. */
  size?: 'sm' | 'md'
}

/**
 * An overlapping stack of avatars with a `+N` overflow bubble. The group
 * exposes the full name list as its accessible label.
 */
/** A gap in the colour of the card or page under the group. */
const ringClasses = 'teal-u-ring-2 teal-u-ring-[color:var(--teal-ground,var(--teal-color-surface))]'

export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { className, max = 4, names, size = 'md', ...props },
  ref,
) {
  const visible = names.slice(0, max)
  // Each avatar covers a little of the one before it, never its initials.
  const overlap = size === 'sm' ? '-teal-u-ms-1' : '-teal-u-ms-1.5'
  const overflow = names.length - visible.length

  return (
    <div
      ref={ref}
      role="group"
      aria-label={names.join(', ')}
      className={cn('teal-u-flex teal-u-items-center', className)}
      {...props}
    >
      {visible.map((name, index) => (
        <Avatar key={name} name={name} size={size} className={cn(ringClasses, index > 0 && overlap)} />
      ))}
      {overflow > 0 ? (
        <span
          aria-hidden="true"
          className={cn(
            'teal-u-box-border teal-u-inline-flex teal-u-shrink-0 teal-u-items-center teal-u-justify-center teal-u-rounded-full teal-tint teal-u-text-xs teal-u-font-bold teal-u-text-on-surface-variant',
            ringClasses,
            overlap,
            size === 'sm' ? 'teal-u-size-8' : 'teal-u-size-10',
          )}
        >
          +{overflow}
        </span>
      ) : null}
    </div>
  )
})
