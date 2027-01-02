/**
 * "Moving from 1.x" content shared by MovingPage and the Markdown generators.
 * Teal 2 puts all of its CSS in cascade layers, so an app's own CSS always wins over it (ADR 0016).
 */

export const movingIntro =
  'Teal 2 puts every rule in one cascade layer, so a class you pass to a module (className, or a slot class such as headerClassName) always beats Teal\'s own class for the same property: at any width, in any state, whichever stylesheet comes first. The price is that your own unlayered CSS beats Teal too, resets included. Two things to do: put your resets in a lower layer, and declare the order of your layers before Teal\'s stylesheet.'

const order = `/* layers.css - import this before @kryv/teal/styles.css */
@layer tw-base, teal-base, teal;`

const tailwind3Css = `/* index.css */
@layer tw-base {
  @tailwind base;
}
@tailwind components;
@tailwind utilities;`

const tailwind3Main = `import './layers.css'
import '@kryv/teal/styles.css'
import './index.css'`

const tailwind4 = `/* One statement, before anything that names a layer: resets below Teal, utilities above it. */
@layer theme, base, teal-base, teal, components, utilities;
@import 'tailwindcss';
@import '@kryv/teal/styles.css';`

const plainCss = `/* Your reset goes in a layer that Teal's layers sit above. */
@layer reset, teal-base, teal;

@layer reset {
  button {
    padding: 0;
  }
}`

const tokens = `/* A token you set on :root now wins in dark mode too. */
:root { --teal-color-primary: #0a6; }

/* Give dark mode its own value under html.dark ... */
html.dark { --teal-color-primary: #4dd; }

/* ... or keep the light value out of dark mode. */
:root:not(.dark) { --teal-color-primary: #0a6; }`

export const movingSteps = [
  {
    id: 'order',
    title: 'Declare the order of your layers first',
    text: 'A layer sits where it is first named. Teal names teal-base and teal when its stylesheet loads, so a layer you name after it ends up above it, and a reset in that layer would beat Teal. Name yours before the import. If your app has no layers of its own, you can skip this step and only move your resets.',
    code: order,
    lang: 'css',
    label: 'layers.css',
  },
  {
    id: 'tailwind-3',
    title: 'Tailwind 3: the preflight goes in a lower layer',
    text: 'The preflight resets buttons, inputs, headings and borders with element selectors. Unlayered, it would now beat Teal\'s classes. Wrap it in the layer below Teal. Your own utilities stay unlayered, and win.',
    code: tailwind3Css,
    lang: 'css',
    label: 'index.css',
    extra: { code: tailwind3Main, lang: 'js', label: 'main.jsx' },
  },
  {
    id: 'tailwind-4',
    title: 'Tailwind 4',
    text: 'Tailwind 4 already puts its preflight in the base layer and its utilities in the utilities layer. Name the layers in the order you want before you import it: base below Teal, utilities above.',
    code: tailwind4,
    lang: 'css',
    label: 'index.css',
  },
  {
    id: 'resets',
    title: 'Your own resets',
    text: 'A rule like button { padding: 0 } or *, ::before { border-width: 0 } used to lose to Teal\'s classes and now wins. If you meant it as a default, put it in a reset layer below Teal. If you meant it to override Teal, leave it where it is: it does that now.',
    code: plainCss,
    lang: 'css',
    label: 'app.css',
  },
  {
    id: 'tokens',
    title: 'Token overrides',
    text: 'Your :root { --teal-... } now also applies in dark mode and the palettes, because it beats Teal\'s html.dark block. Write the dark value under html.dark, or keep the light value out of dark mode.',
    code: tokens,
    lang: 'css',
    label: 'theme.css',
  },
]

export const movingNotes = [
  'Props that set spacing, gap, columns or sizes (Flex, Stack, Grid, Columns, Box, Masonry, FloatingPanel, LazyImage, ScrollArea, StickyHeader, Resizable) no longer write inline styles. A class of yours can change them, and your own style prop still comes last.',
  'The focus ring is a box shadow. A class that sets box-shadow (shadow-none, hover:shadow-lg) now replaces it, so keep a visible focus style when you set one.',
  'Forced-colors and reduced-motion rules stay important: a user\'s settings are not the app\'s to override. A disabled Button under forced colors is no longer one of them, and a class can change its rule (a browser may still paint a native disabled button in system colours).',
  'base.css is in its own layer, teal-base, below teal. It has no effect on your own layers.',
]
