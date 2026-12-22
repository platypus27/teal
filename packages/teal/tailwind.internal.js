import tealPreset from './tailwind.preset.js'

const publicTheme = tealPreset.theme.extend
const colors = Object.fromEntries(
  Object.entries(publicTheme.colors).map(([name, value]) => [
    name.replace(/^teal-/, ''),
    value,
  ]),
)

/** @type {import('tailwindcss').Config} */
export default {
  prefix: 'teal-u-',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ...colors,
        page: 'var(--teal-surface-page)',
        card: 'var(--teal-surface-card)',
        field: 'var(--teal-surface-field)',
        control: 'var(--teal-surface-control)',
        thumb: 'var(--teal-surface-thumb)',
        'primary-hover': 'color-mix(in srgb, var(--teal-color-on-primary) 8%, var(--teal-color-primary))',
        'track-hover': 'color-mix(in srgb, var(--teal-color-on-surface) 4%, var(--teal-color-surface-container-highest))',
        'control-hover': 'color-mix(in srgb, var(--teal-color-on-surface) 4%, var(--teal-surface-control))',
      },
      borderColor: { strong: 'var(--teal-border-strong)' },
      fontFamily: {
        headline: ['var(--teal-font-headline)'],
        body: ['var(--teal-font-body)'],
        label: ['var(--teal-font-body)'],
      },
      borderRadius: {
        sm: '0.375rem',
        DEFAULT: '0.5rem',
        md: '0.625rem',
        lg: 'var(--teal-radius-nested)',
        xl: 'var(--teal-radius-control)',
        '2xl': 'var(--teal-radius-surface)',
        '3xl': '1.5rem',
        overlay: 'var(--teal-radius-overlay)',
        dialog: 'var(--teal-radius-xl)',
        full: 'var(--teal-radius-pill)',
      },
      boxShadow: {
        ring: 'var(--teal-focus-ring)',
        invalid: '0 0 0 3px color-mix(in srgb, var(--teal-color-error) 20%, transparent)',
        sm: 'var(--teal-depth-2)',
        raised: 'var(--teal-shadow-raised)',
        overlay: 'var(--teal-shadow-overlay)',
        voxel: 'var(--teal-shadow-voxel)',
      },
    },
  },
  plugins: [],
}
