/**
 * Class recipes for layers that float (ADR-0015). Every popup, option list and
 * modal takes its look from here, and the look itself comes from the glass
 * tokens, so one change reaches all of them. Padding, size and position stay
 * with the component.
 */

/** A bar docked to an edge while content scrolls under it. Add the side of its hairline, such as teal-u-border-t. */
export const barClasses = 'teal-glass teal-glass-bar teal-u-border-solid teal-u-border-[color:var(--teal-border-subtle)]'

/** The same bar in the flow of the page: solid, and clear inside glass so the panel shows. Add the side of its hairline. */
export const flowBarClasses = 'teal-flow-bar'

/** A panel or toolbar that stays open over the page. */
export const panelClasses = 'teal-glass teal-glass-thick teal-u-text-on-surface'

/** Dims the page behind a modal layer. It never blurs. */
export const scrimClasses =
  'teal-dialog-overlay teal-u-fixed teal-u-inset-0 teal-u-z-[var(--teal-z-overlay)] teal-u-bg-[color:var(--teal-scrim)]'

/** The material of any layer over the scrim. It makes up for the light the scrim takes. */
export const modalGlassClasses = 'teal-glass teal-glass-thick teal-glass-modal'

/** A dialog, drawer or sheet over the scrim. */
export const modalClasses =
  modalGlassClasses + ' teal-u-fixed teal-u-z-[var(--teal-z-dialog)] teal-u-text-on-surface teal-u-outline-none'

/** Places a modal in the middle of the window and keeps it inside. Add its largest width. */
export const centredClasses =
  'teal-dialog-content teal-u-start-1/2 teal-u-top-1/2 teal-u-max-h-[calc(100vh-2rem)] teal-u-w-[calc(100%-2rem)] -teal-u-translate-x-1/2 -teal-u-translate-y-1/2 teal-u-overflow-y-auto teal-u-p-6'

/** The dark label that names a control. */
export const tooltipClasses =
  'teal-glass teal-glass-thick teal-glass-inverse teal-u-rounded-xl teal-u-px-3 teal-u-py-1.5 teal-u-text-xs teal-u-font-medium'

/** A popup beside its trigger: menus, lists, pickers, popovers. */
export const popupClasses =
  'teal-popper-content teal-glass teal-glass-thick teal-u-rounded-overlay teal-u-z-[var(--teal-z-popover)] teal-u-text-on-surface teal-u-outline-none'

/** Where a popup sits: a small gap from its trigger, and never against the edge of the window. */
export const popupPlacement = { collisionPadding: 8, sideOffset: 6 }

/** One row of a menu or list inside a popup. */
export const rowClasses =
  'teal-u-flex teal-u-min-h-9 teal-u-cursor-default teal-u-select-none teal-u-items-center teal-u-gap-2.5 teal-u-rounded-xl teal-u-px-3 teal-u-py-2 teal-u-text-sm teal-u-text-on-surface teal-u-no-underline'

/** The row under the pointer or the arrow keys, for lists that mark it with data-highlighted. */
export const rowHighlightClasses = 'data-[highlighted]:teal-u-bg-primary/10'

/** A disabled row, whether Radix or ARIA marks it. */
export const rowDisabledClasses =
  'data-[disabled]:teal-u-pointer-events-none data-[disabled]:teal-u-opacity-45 aria-[disabled=true]:teal-u-pointer-events-none aria-[disabled=true]:teal-u-opacity-45'

/** A row that can be checked keeps room for the mark at its start. */
export const checkRowClasses = 'teal-u-relative teal-u-ps-8'

/** Holds the check mark of a checkable row. */
export const rowMarkClasses =
  'teal-u-absolute teal-u-start-2 teal-u-flex teal-u-size-[var(--teal-icon-sm)] teal-u-items-center teal-u-justify-center teal-u-text-primary'

/** The hairline between groups of rows. */
export const rowSeparatorClasses = 'teal-u-mx-2.5 teal-u-my-[5px] teal-u-h-px teal-u-bg-on-surface/10'

/** The hairline of a header or footer inside a layer. Add the side, such as teal-u-border-b. */
export const layerRuleClasses = 'teal-u-border-0 teal-u-border-solid teal-u-border-on-surface/10'
