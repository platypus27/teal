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
  'teal-color-error-dim': { light: [160, 24, 25], dark: [231, 103, 97] },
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
  'teal-color-error': { light: [194, 33, 34], dark: [249, 127, 122] },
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
  'teal-color-product-photos': { light: [180, 64, 137], dark: [244, 150, 187] },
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

export const sharedTokens = {
  '--teal-font-body': "'Manrope', ui-sans-serif, system-ui, sans-serif",
  '--teal-font-headline': "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif",
  /* Radius scale (10/14/20/28px): controls use the control radius (0.875rem);
     panels and cards use the larger surface radius; nested items inside
     padded containers use the concentric nested radius (0.625rem); pill is
     reserved for icon-only controls (IconButton and friends), tags, and
     avatars. */
  '--teal-radius-control': '0.875rem',
  '--teal-radius-surface': '1.25rem',
  '--teal-radius-nested': 'calc(var(--teal-radius-control) - 0.25rem)',
  '--teal-radius-xl': '1.75rem',
  '--teal-radius-pill': '9999px',
  '--teal-border-subtle': 'color-mix(in srgb, var(--teal-color-outline-variant) 55%, transparent)',
  '--teal-border-strong': 'var(--teal-color-outline)',
  /* Flush focus ring: no gap between the control border and the highlight. */
  '--teal-focus-ring': '0 0 0 2px var(--teal-color-primary)',
  '--teal-shadow-raised': '0 1px 2px rgb(0 0 0 / 0.04), 0 10px 28px -18px rgb(0 0 0 / 0.22)',
  '--teal-shadow-card': 'var(--teal-shadow-raised)',
  '--teal-shadow-overlay': '0 2px 6px rgb(0 0 0 / 0.1), 0 20px 56px -20px rgb(0 0 0 / 0.38)',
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
  { name: 'Extra-large radius', token: '--teal-radius-xl' },
  { name: 'Pill radius', token: '--teal-radius-pill' },
  { name: 'Subtle border', token: '--teal-border-subtle' },
  { name: 'Strong border', token: '--teal-border-strong' },
  { name: 'Focus ring', token: '--teal-focus-ring' },
  { name: 'Raised elevation', token: '--teal-shadow-raised' },
  { name: 'Overlay elevation', token: '--teal-shadow-overlay' },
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
