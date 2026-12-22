import { layerRuleClasses } from './layer-classes'

/**
 * Class recipes for solid content (ADR-0015): cards, code panes, rows. Content
 * never blurs. Hover is a trace of ink, so it shows on a page and on a card, by
 * day and by night.
 */

/** A raised card. Add padding. */
export const cardClasses = 'teal-raised-surface teal-u-border teal-u-bg-card'

/** A sunken pane for code, logs and raw data. */
export const wellClasses =
  'teal-u-rounded-xl teal-u-border teal-u-border-solid teal-u-border-[color:var(--teal-border-subtle)] teal-u-bg-field'

/** Anything in content that reacts to the pointer. */
export const hoverClasses = 'hover:teal-u-bg-on-surface/[0.06]'

/** The selected row of a tree, table or list. */
export const selectedClasses = 'teal-u-bg-primary/10'

/** A row with a hairline under it, except the last one. */
export const ruledRowClasses = `${layerRuleClasses} teal-u-border-b last:teal-u-border-b-0`

/** Column headers of every table. */
export const tableHeadClasses = 'teal-table-head teal-u-text-[0.8125rem] teal-u-text-on-surface-variant'
