/** Foundation metadata is generated from the package token source. */
import tokenData from '../generated/tokens.js'

export const colorTokens = tokenData.colors
export const visualTokens = tokenData.visualTokens

export const typeTokens = [
  { token: '--teal-font-headline', label: 'Plus Jakarta Sans', className: 'font-teal-headline' },
  { token: '--teal-font-body', label: 'Manrope', className: 'font-teal-body' },
]

export const depthLevels = [
  { name: 'Depth 1', token: '--teal-depth-1', className: 'bg-[var(--teal-surface-card)] [box-shadow:var(--teal-depth-1)]', use: 'Content that rests on the page: cards, tables, alerts. No border.' },
  { name: 'Depth 2', token: '--teal-depth-2', className: 'bg-[var(--teal-surface-card)] [box-shadow:var(--teal-depth-2)]', use: 'Controls you press, tab thumbs, and bars docked to an edge.' },
  { name: 'Depth 3', token: '--teal-depth-3', className: 'bg-[var(--teal-surface-card)] [box-shadow:var(--teal-depth-3)]', use: 'Layers that float: menus, select lists, floating rails, toasts.' },
  { name: 'Depth 4', token: '--teal-depth-4', className: 'bg-[var(--teal-surface-card)] [box-shadow:var(--teal-depth-4)]', use: 'Dialogs and sheets, over a scrim.' },
]

export const glassRules = [
  'Use glass only for a layer that floats over something: app bars, navigation, toolbars, menus, dialogs, sheets, toasts, tooltips, and panels over art. A bar that stays in the page, and every form control, is solid.',
  'Keep content solid: cards on a page, tables, forms, and charts.',
  'Do not put glass on glass. Teal makes a glass layer inside another, or a popup over an open dialog, solid.',
  'Use two strengths only. Clear is the default, for panels, bars, rails and toasts. Add teal-glass-thick for menus and dialogs, which hold dense text.',
  'Get legibility from the ink, not from more tint. Inside glass, muted text and clear-glass outlines switch to a stronger tone by themselves.',
  'Do not put bare status colours on glass. Use a Badge, which has a solid base, or ink text beside a coloured icon. Write links in ink with an underline.',
  'Show at most four blurred surfaces at once over a moving scene, and never animate the blur.',
  "Reduced transparency, forced colours, and browsers without backdrop-filter get solid surfaces automatically. For anything else, set data-teal-glass='off' on the root element.",
]

export const glassExample = `<div className="teal-glass rounded-[var(--teal-radius-surface)] p-5">Clear: panels, bars, rails, toasts</div>
<div className="teal-glass teal-glass-thick rounded-[var(--teal-radius-overlay)] p-5">Thick: menus and dialogs</div>`

export const glassOffNotes = [
  'The browser draws without a GPU. Blur then costs about 2 milliseconds a frame for each small panel, and about 19 for a dialog. Teal cannot see this by itself, so the application has to check.',
  'The page needs more than four blurred surfaces over a moving scene.',
  'Do not set it for dark mode, for small screens, or to fix contrast. Those already work, and a contrast problem deserves a bug report.',
]

export const glassOffExample = `const gl = document.createElement('canvas').getContext('webgl')
const info = gl?.getExtension('WEBGL_debug_renderer_info')
const renderer = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''

if (!gl || /swiftshader|llvmpipe|software|basic render/i.test(renderer)) {
  document.documentElement.dataset.tealGlass = 'off'
}`

export const contentRules = [
  'A card, table, list or chart is solid. It rests on the page with a soft shadow and a hairline edge.',
  'Code, logs and raw data sit in a sunken pane that follows the theme.',
  'Hover is a trace of ink, and selection a trace of the primary colour. Both show on a page and on a card, in both themes.',
  'A chart never tells values apart by colour alone. Lines have their own marker or dash, bars and slices their own texture, and the legend shows the same mark.',
  'Charts, code and logs read from left to right in every language. Everything else follows the reading direction.',
]

export const shapeNotes = [
  'Controls use an 11 pixel radius, cards 18, and dialogs 22. A nested corner is its parent radius less the gap between them.',
  'Space follows a 4 pixel grid: 20 to 24 pixels inside a card, 16 to 20 between cards, 8 to 12 between related controls.',
  'Motion runs 160 to 600 milliseconds, moves only transform and opacity, and stops when the reader prefers reduced motion.',
]

export const typeNotes = [
  'Headings and large numbers use Plus Jakarta Sans at extra bold with tight tracking. A Stat value is 34 pixels.',
  'Body, labels, and table headers use Manrope in sentence case. Labels are semibold, never uppercase.',
  'Text starts at the leading edge. Numbers in a table column end at the trailing edge with tabular digits.',
]
