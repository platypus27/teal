/**
 * Canonical semantic token source. The generator emits the CSS, Tailwind
 * preset, JSON, types for tests, and docs metadata.
 *
 * Mist and forest light, deeper green dark.
 */
export const colorTokens = {
  /* Main and supporting ink for both themes. */
  'teal-color-on-surface': { light: [19, 30, 32], dark: [227, 241, 235] },
  'teal-color-primary-dim': { light: [0, 70, 47], dark: [34, 193, 174] },
  'teal-color-secondary-fixed-dim': { light: [34, 88, 122], dark: [140, 199, 230] },
  'teal-color-on-error-container': { light: [118, 22, 21], dark: [255, 223, 222] },
  'teal-color-on-tertiary-fixed-variant': { light: [5, 62, 33], dark: [0, 20, 12] },
  'teal-color-on-tertiary-fixed': { light: [5, 62, 33], dark: [0, 20, 12] },
  'teal-color-on-tertiary-container': { light: [5, 62, 33], dark: [213, 245, 222] },
  'teal-color-inverse-on-surface': { light: [237, 243, 245], dark: [8, 40, 30] },
  'teal-color-on-tertiary': { light: [255, 255, 255], dark: [0, 20, 12] },
  /* Cool mist by day and graduated forest surfaces at night. */
  'teal-color-surface': { light: [249, 252, 253], dark: [9, 27, 21] },
  'teal-color-on-primary-container': { light: [0, 59, 38], dark: [221, 244, 240] },
  'teal-color-error-container': { light: [254, 230, 230], dark: [106, 32, 32] },
  'teal-color-secondary-fixed': { light: [218, 235, 244], dark: [31, 64, 59] },
  /* Status: secondary for info, tertiary for success, warning, error and stale. */
  'teal-color-tertiary': { light: [2, 118, 36], dark: [106, 216, 149] },
  'teal-color-error-dim': { light: [133, 6, 13], dark: [231, 103, 97] },
  'teal-color-surface-bright': { light: [255, 255, 255], dark: [46, 70, 60] },
  'teal-color-tertiary-container': { light: [214, 246, 224], dark: [17, 68, 42] },
  'teal-color-primary': { light: [2, 92, 63], dark: [70, 216, 196] },
  'teal-color-background': { light: [237, 244, 245], dark: [2, 17, 11] },
  'teal-color-surface-container': { light: [248, 251, 251], dark: [17, 37, 30] },
  'teal-color-tertiary-fixed': { light: [180, 238, 199], dark: [106, 216, 149] },
  'teal-color-surface-dim': { light: [219, 225, 226], dark: [3, 19, 13] },
  'teal-color-secondary': { light: [34, 88, 122], dark: [140, 199, 230] },
  'teal-color-surface-variant': { light: [230, 236, 237], dark: [28, 50, 42] },
  'teal-color-on-primary': { light: [255, 255, 255], dark: [0, 20, 12] },
  'teal-color-error': { light: [162, 7, 17], dark: [249, 127, 122] },
  'teal-color-warning': { light: [162, 78, 16], dark: [240, 186, 95] },
  'teal-color-stale': { light: [106, 114, 116], dark: [128, 153, 142] },
  'teal-color-on-primary-fixed': { light: [255, 255, 255], dark: [0, 20, 12] },
  'teal-color-primary-fixed': { light: [2, 92, 63], dark: [70, 216, 196] },
  'teal-color-inverse-primary': { light: [167, 224, 196], dark: [0, 100, 95] },
  'teal-color-tertiary-fixed-dim': { light: [92, 203, 137], dark: [106, 216, 149] },
  'teal-color-surface-container-highest': { light: [225, 231, 233], dark: [31, 54, 45] },
  'teal-color-surface-container-lowest': { light: [255, 255, 255], dark: [5, 22, 16] },
  'teal-color-on-secondary-fixed': { light: [12, 46, 68], dark: [222, 240, 236] },
  'teal-color-on-primary-fixed-variant': { light: [255, 255, 255], dark: [0, 20, 12] },
  'teal-color-secondary-dim': { light: [19, 71, 102], dark: [118, 177, 207] },
  'teal-color-on-secondary-fixed-variant': { light: [255, 255, 255], dark: [0, 20, 12] },
  'teal-color-on-secondary-container': { light: [12, 46, 68], dark: [222, 240, 236] },
  'teal-color-on-secondary': { light: [255, 255, 255], dark: [0, 20, 12] },
  'teal-color-inverse-surface': { light: [26, 35, 38], dark: [219, 237, 229] },
  'teal-color-primary-fixed-dim': { light: [2, 92, 63], dark: [70, 216, 196] },
  /* Borders: neutral control outlines and quiet decorative dividers. */
  'teal-color-outline-variant': { light: [196, 206, 209], dark: [48, 79, 67] },
  'teal-color-on-background': { light: [19, 30, 32], dark: [227, 241, 235] },
  'teal-color-surface-container-high': { light: [232, 238, 239], dark: [23, 45, 37] },
  'teal-color-secondary-container': { light: [218, 235, 244], dark: [31, 64, 59] },
  'teal-color-on-surface-variant': { light: [76, 89, 93], dark: [156, 187, 174] },
  'teal-color-outline': { light: [110, 124, 127], dark: [116, 149, 135] },
  'teal-color-surface-container-low': { light: [250, 253, 254], dark: [13, 32, 25] },
  'teal-color-surface-tint': { light: [2, 92, 63], dark: [70, 216, 196] },
  'teal-color-primary-container': { light: [212, 240, 225], dark: [3, 75, 66] },
  'teal-color-on-error': { light: [255, 255, 255], dark: [0, 20, 12] },
  /* Per-product accents for identities and categorical charts. */
  'teal-color-product-home': { light: [2, 92, 63], dark: [70, 216, 196] },
  'teal-color-product-photos': { light: [180, 64, 137], dark: [224, 98, 160] },
  'teal-color-product-yang': { light: [184, 98, 27], dark: [248, 191, 108] },
  'teal-color-product-trict': { light: [191, 59, 53], dark: [246, 130, 95] },
  'teal-color-product-twinkle': { light: [101, 74, 187], dark: [164, 148, 246] },
}

// Named palettes override a subset of colorTokens. Tokens not listed inherit
// the default (safari) values. Keys are the same token keys as colorTokens so
// the generated CSS variables are the usual --teal-color-* names. The
// generators emit override blocks scoped to [data-palette='<name>'].
export const palettes = {
  garden: {
    light: {
      'teal-color-surface': [242, 249, 245],
      // Darkened from the mockup's #2e7d32 (46, 125, 50) so primary keeps AA
      // contrast when it is text on surfaces and on primary/10 or /15 tints
      // (Badge, Sidebar, TreeSelect, Command); see test/tokens.test.ts.
      'teal-color-primary': [27, 94, 32],
    },
    dark: {
      'teal-color-surface': [22, 28, 24],
      'teal-color-primary': [129, 199, 132],
    },
  },
}

// Light shadows are tinted with the ink token so they follow the palette.
const ink = (percent) => `color-mix(in srgb, var(--teal-color-on-surface) ${percent}%, transparent)`

export const sharedTokens = {
  '--teal-font-body': "'Manrope', ui-sans-serif, system-ui, sans-serif",
  '--teal-font-headline': "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
  /* Radius scale (ADR-0015): 11px controls, 18px cards, 22px dialogs. The
     other two follow their neighbour so corners stay concentric: nested is a
     control radius inside 4px of padding, overlay is a control radius plus the
     5px a menu pads its items by. Pill is reserved for icon-only controls,
     tags, and avatars. */
  '--teal-radius-control': '0.6875rem',
  '--teal-radius-surface': '1.125rem',
  '--teal-radius-nested': 'calc(var(--teal-radius-control) - 0.25rem)',
  '--teal-radius-overlay': 'calc(var(--teal-radius-control) + 0.3125rem)',
  '--teal-radius-xl': '1.375rem',
  '--teal-radius-pill': '9999px',
  '--teal-border-subtle': 'color-mix(in srgb, var(--teal-color-outline-variant) 55%, transparent)',
  '--teal-border-strong': 'var(--teal-color-outline)',
  /* Two-tone focus ring: a solid gap, then the primary ring. The gap keeps the
     ring at 3:1 on any backdrop, including a primary button and voxel art.
     Items inside a clipping list use the inset form. */
  '--teal-focus-gap': {
    light: 'var(--teal-color-surface-container-lowest)',
    dark: 'var(--teal-color-background)',
  },
  '--teal-focus-ring': '0 0 0 2px var(--teal-focus-gap), 0 0 0 4px var(--teal-color-primary)',
  '--teal-focus-ring-inset': 'inset 0 0 0 2px var(--teal-color-primary)',
  /* Solid content surfaces. Light cards are the brightest tone; dark cards are
     a lighter tone than the page, with a faint edge because shadows barely
     read there. The dark page stays a visible green rather than near black.
     Fields are wells, so they sit below the card. */
  '--teal-surface-page': {
    light: 'var(--teal-color-background)',
    dark: 'var(--teal-color-surface)',
  },
  '--teal-surface-card': {
    light: 'var(--teal-color-surface-container-lowest)',
    dark: 'var(--teal-color-surface-container-high)',
  },
  '--teal-surface-field': {
    light: 'var(--teal-color-surface-container-low)',
    dark: 'var(--teal-color-surface-container-lowest)',
  },
  '--teal-surface-control': {
    light: 'var(--teal-color-surface-container-lowest)',
    dark: 'var(--teal-color-surface-container-highest)',
  },
  '--teal-surface-thumb': {
    light: 'var(--teal-color-surface-container-lowest)',
    dark: 'var(--teal-color-surface-bright)',
  },
  '--teal-surface-edge': { light: 'transparent', dark: 'rgb(255 255 255 / 0.05)' },
  /* Depth levels (ADR-0015): 1 rests on the page (cards), 2 is a control or a
     docked bar, 3 floats (menus, rails, toasts), 4 is modal (dialogs). */
  '--teal-shade-soft': { light: ink(6), dark: 'rgb(0 0 0 / 0.3)' },
  '--teal-shade-mid': { light: ink(16), dark: 'rgb(0 0 0 / 0.5)' },
  '--teal-shade-deep': { light: ink(30), dark: 'rgb(0 0 0 / 0.55)' },
  /* The hairline around a floating layer. By night glass has its own edge, and a
     black rim outside it would look like a bevel. */
  '--teal-shade-rim': { light: ink(6), dark: 'transparent' },
  '--teal-depth-1': '0 1px 2px var(--teal-shade-soft), 0 10px 26px -10px var(--teal-shade-mid)',
  '--teal-depth-2': '0 1px 2px var(--teal-shade-mid), 0 2px 6px var(--teal-shade-soft)',
  '--teal-depth-3':
    '0 0 0 1px var(--teal-shade-rim), 0 4px 12px var(--teal-shade-soft), 0 18px 40px -14px var(--teal-shade-deep)',
  '--teal-depth-4':
    '0 0 0 1px var(--teal-shade-rim), 0 8px 20px var(--teal-shade-soft), 0 32px 72px -16px var(--teal-shade-deep)',
  '--teal-shadow-raised': 'var(--teal-depth-1)',
  '--teal-shadow-card': 'var(--teal-shadow-raised)',
  '--teal-shadow-overlay': 'var(--teal-depth-3)',
  /* Glass (ADR-0015): one material in two strengths. Clear is for panels, bars,
     rails and toasts; thick is for menus and dialogs, which hold dense text.
     The numbers are measured, not chosen: apps/docs/tests/surfaces.spec.js
     fails if text on glass drops under WCAG AA, if light glass leaves
     the neutral range over sand or haze, or if glass stops showing what is behind it. */
  '--teal-glass-solid': {
    light: 'var(--teal-surface-card)',
    dark: 'var(--teal-color-surface-container)',
  },
  /* By day the tint is white with a trace of grey, so a panel reads as white
     glass and stays neutral. */
  '--teal-glass-tint': {
    light: 'color-mix(in srgb, var(--teal-color-outline-variant) 4%, var(--teal-color-surface-container-lowest))',
    dark: 'var(--teal-glass-solid)',
  },
  '--teal-glass-clear': { light: '72%', dark: '60%' },
  '--teal-glass-thick': { light: '78%', dark: '66%' },
  /* Muted text on glass is close to full ink, so the tint can stay clear. */
  '--teal-glass-muted': {
    light: 'color-mix(in srgb, var(--teal-color-on-surface) 78%, var(--teal-color-outline))',
    dark: 'color-mix(in srgb, var(--teal-color-on-surface) 86%, var(--teal-color-outline))',
  },
  '--teal-glass-blur': '12px',
  /* Dialogs and popups hold text over whatever the page has there. At 12px a primary
     button behind one still reads as a smudge. This is wide enough to dissolve a
     button or a table row, while large areas of colour still come through. */
  '--teal-glass-blur-wide': '72px',
  /* Low by day, so sand cannot turn a panel yellow. */
  '--teal-glass-saturation': { light: '0.08', dark: '1.3' },
  /* Moves the backdrop away from the ink, so more of it can show. By day it also
     makes a panel over art read as white instead of grey. Over a pale page a layer
     is then plain white, and its rim and shadow set it apart. */
  '--teal-glass-brightness': { light: '1.6', dark: '0.76' },
  '--teal-glass-brightness-content': { light: '1.6', dark: '0.76' },
  /* A modal sees the page through the scrim. By day this gives back the light the
     scrim takes, so a dialog is as white as a menu. */
  '--teal-glass-brightness-modal': { light: '2.1', dark: '0.76' },
  /* One even hairline, with no lit top edge or gradient: the glass is matte. */
  '--teal-glass-edge': { light: 'rgb(255 255 255 / 0.7)', dark: 'rgb(255 255 255 / 0.12)' },
  /* A tooltip is dark glass on a light page. By night a pale one would glare,
     so it is the same smoked glass as a menu. */
  '--teal-glass-inverse': { light: 'var(--teal-color-inverse-surface)', dark: 'var(--teal-glass-solid)' },
  '--teal-glass-inverse-ink': {
    light: 'var(--teal-color-inverse-on-surface)',
    dark: 'var(--teal-color-on-surface)',
  },
  '--teal-glass-inverse-edge': { light: 'transparent', dark: 'var(--teal-glass-edge)' },
  /* The lit edge and coloured glow of a filled button. By night both read as shine. */
  '--teal-action-edge': { light: 'rgb(255 255 255 / 0.16)', dark: 'transparent' },
  '--teal-action-glow': { light: '50%', dark: '0%' },
  '--teal-scrim': { light: 'rgb(12 28 24 / 0.32)', dark: 'rgb(0 0 0 / 0.44)' },
  /* Behind a photo the page should fall away, by day and by night. */
  '--teal-scrim-media': 'rgb(0 0 0 / 0.84)',
  /* Voxel bevel: inset top highlight plus a deep ambient drop. Theme-aware
     (light value in :root, dark value in html.dark). */
  '--teal-shadow-voxel': {
    light: '0 1px 0 rgb(255 255 255 / 0.7) inset, 0 18px 50px rgb(26 35 38 / 0.20)',
    dark: '0 1px 0 rgb(255 255 255 / 0.06) inset, 0 18px 50px rgb(0 0 0 / 0.55)',
  },
  '--teal-icon-xs': '0.875rem',
  '--teal-icon-sm': '1rem',
  '--teal-icon-md': '1.25rem',
  '--teal-icon-lg': '1.5rem',
  '--teal-icon-xl': '2rem',
  '--teal-motion-fast': '160ms',
  '--teal-motion-standard': '200ms',
  '--teal-motion-med': '320ms',
  '--teal-motion-slow': '600ms',
  '--teal-motion-ease': 'cubic-bezier(0.22, 1, 0.36, 1)',
  /* Popups stay above the dialog surface: a menu, select, or combobox opened
     from inside a dialog is portaled to the body, so a lower layer would put
     it under the dialog and make its items unclickable. Toasts stay above
     popups; tooltips stay topmost. */
  '--teal-z-popover': '52',
  '--teal-z-overlay': '50',
  '--teal-z-dialog': '51',
  '--teal-z-toast': '60',
  '--teal-z-tooltip': '70',
}

export const documentationColors = [
  { name: 'Primary', token: '--teal-color-primary', bg: 'bg-teal-primary', fg: 'text-teal-on-primary' },
  { name: 'Information', token: '--teal-color-secondary', bg: 'bg-teal-secondary', fg: 'text-teal-on-secondary' },
  { name: 'Success', token: '--teal-color-tertiary', bg: 'bg-teal-tertiary', fg: 'text-teal-on-tertiary' },
  { name: 'Warning', token: '--teal-color-warning', bg: 'bg-teal-warning', fg: 'text-teal-on-primary' },
  { name: 'Danger', token: '--teal-color-error', bg: 'bg-teal-error', fg: 'text-teal-on-error' },
  { name: 'Stale', token: '--teal-color-stale', bg: 'bg-teal-stale', fg: 'text-teal-on-primary' },
  { name: 'Home accent', token: '--teal-color-product-home', bg: 'bg-teal-product-home', fg: 'text-teal-on-primary' },
  { name: 'Photos accent', token: '--teal-color-product-photos', bg: 'bg-teal-product-photos', fg: 'text-teal-on-primary' },
  { name: 'Yang accent', token: '--teal-color-product-yang', bg: 'bg-teal-product-yang', fg: 'text-black' },
  { name: 'Trict accent', token: '--teal-color-product-trict', bg: 'bg-teal-product-trict', fg: 'text-teal-on-primary' },
  { name: 'Twinkle accent', token: '--teal-color-product-twinkle', bg: 'bg-teal-product-twinkle', fg: 'text-teal-on-primary' },
  { name: 'Surface', token: '--teal-color-surface-container', bg: 'bg-teal-surface-container', fg: 'text-teal-on-surface' },
  { name: 'Elevated surface', token: '--teal-color-surface-container-high', bg: 'bg-teal-surface-container-high', fg: 'text-teal-on-surface' },
]

export const documentationVisualTokens = [
  { name: 'Control radius', token: '--teal-radius-control' },
  { name: 'Surface radius', token: '--teal-radius-surface' },
  { name: 'Overlay radius', token: '--teal-radius-overlay' },
  { name: 'Dialog radius', token: '--teal-radius-xl' },
  { name: 'Pill radius', token: '--teal-radius-pill' },
  { name: 'Subtle border', token: '--teal-border-subtle' },
  { name: 'Strong border', token: '--teal-border-strong' },
  { name: 'Focus ring', token: '--teal-focus-ring' },
  { name: 'Raised elevation', token: '--teal-shadow-raised' },
  { name: 'Overlay elevation', token: '--teal-shadow-overlay' },
  { name: 'Depth 1, resting', token: '--teal-depth-1' },
  { name: 'Depth 2, control', token: '--teal-depth-2' },
  { name: 'Depth 3, floating', token: '--teal-depth-3' },
  { name: 'Depth 4, modal', token: '--teal-depth-4' },
  { name: 'Card surface', token: '--teal-surface-card' },
  { name: 'Field surface', token: '--teal-surface-field' },
  { name: 'Glass tint', token: '--teal-glass-tint' },
  { name: 'Glass strength, clear', token: '--teal-glass-clear' },
  { name: 'Glass strength, thick', token: '--teal-glass-thick' },
  { name: 'Glass muted ink', token: '--teal-glass-muted' },
  { name: 'Glass solid fallback', token: '--teal-glass-solid' },
  { name: 'Glass blur', token: '--teal-glass-blur' },
  { name: 'Glass blur, dialogs and popups', token: '--teal-glass-blur-wide' },
  { name: 'Glass saturation', token: '--teal-glass-saturation' },
  { name: 'Glass brightness', token: '--teal-glass-brightness' },
  { name: 'Glass brightness over content', token: '--teal-glass-brightness-content' },
  { name: 'Glass brightness over a scrim', token: '--teal-glass-brightness-modal' },
  { name: 'Glass edge', token: '--teal-glass-edge' },
  { name: 'Dialog scrim', token: '--teal-scrim' },
  { name: 'Photo scrim', token: '--teal-scrim-media' },
  { name: 'Voxel bevel', token: '--teal-shadow-voxel' },
  { name: 'Extra-small icon', token: '--teal-icon-xs' },
  { name: 'Small icon', token: '--teal-icon-sm' },
  { name: 'Medium icon', token: '--teal-icon-md' },
  { name: 'Large icon', token: '--teal-icon-lg' },
  { name: 'Extra-large icon', token: '--teal-icon-xl' },
  { name: 'Fast motion', token: '--teal-motion-fast' },
  { name: 'Standard motion', token: '--teal-motion-standard' },
  { name: 'Medium motion', token: '--teal-motion-med' },
  { name: 'Slow motion', token: '--teal-motion-slow' },
  { name: 'Voxel ease', token: '--teal-motion-ease' },
]

export const contrastPairs = [
  ['teal-color-on-surface', 'teal-color-surface'],
  ['teal-color-on-surface-variant', 'teal-color-surface-variant'],
  ['teal-color-on-background', 'teal-color-background'],
  ['teal-color-on-primary', 'teal-color-primary'],
  ['teal-color-on-primary-container', 'teal-color-primary-container'],
  ['teal-color-on-primary-fixed', 'teal-color-primary-fixed'],
  ['teal-color-on-primary-fixed-variant', 'teal-color-primary-fixed-dim'],
  ['teal-color-on-secondary', 'teal-color-secondary'],
  ['teal-color-on-secondary-container', 'teal-color-secondary-container'],
  ['teal-color-on-secondary-fixed', 'teal-color-secondary-fixed'],
  ['teal-color-on-secondary-fixed-variant', 'teal-color-secondary-fixed-dim'],
  ['teal-color-on-tertiary', 'teal-color-tertiary'],
  ['teal-color-on-tertiary-container', 'teal-color-tertiary-container'],
  ['teal-color-on-tertiary-fixed', 'teal-color-tertiary-fixed'],
  ['teal-color-on-tertiary-fixed-variant', 'teal-color-tertiary-fixed-dim'],
  ['teal-color-on-error', 'teal-color-error'],
  ['teal-color-on-error-container', 'teal-color-error-container'],
  ['teal-color-inverse-on-surface', 'teal-color-inverse-surface'],
  ['teal-color-inverse-primary', 'teal-color-inverse-surface'],
]
