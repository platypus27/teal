# 0016. An app's class always wins

- Status: Proposed
- Date: 2027-01-01
- Builds on [ADR 0015](0015-soft-depth-and-glass.md), whose note about a first try in a cascade layer this replaces

## Context

An app passes `className` to a Teal component to change how it looks. Before this
change the class won only when it happened to be more specific than Teal's own, or
came later in the page. Teal's stylesheet was plain, unlayered CSS, so an app's
reset (`button { padding: 0 }`), a responsive or state variant in another file,
or the order of two imports each decided a fight that the app never meant to
have. In a reproduction with 19 cases, the app's class lost 9 with its sheet after
Teal's and 18 with it before. Teal also wrote some props as
inline styles (`gap`, `p`, `columns`), which beat every class.

## Decision

- **Everything Teal draws is in one native cascade layer, `teal`.** Unlayered CSS
  beats any layer whatever its specificity, source order, media query or state,
  so an app's class wins over Teal's for the same property. The build adds the
  layer as its last step (`scripts/cascade-layer.mjs`). Inside the layer nothing
  changes: Teal's own rules fight each other as they did.
- **`base.css` is in a second layer, `teal-base`, declared before `teal`**, so
  Teal's component rules still beat its own body defaults. `@property`,
  `@keyframes` and `@font-face` stay outside the layers, where they are global
  anyway.
- **The order is declared in the file.** `styles.css` starts with
  `@layer teal-base,teal;`. An app that uses layers itself must declare its own
  order first, with the reset layers below Teal's and the utility layers above.
  For Tailwind 3 that means `@layer tw-base, teal-base, teal;` and the preflight
  in `tw-base`. For Tailwind 4, `@layer theme, base, teal-base, teal, components, utilities;`.
- **Important declarations stay outside the layer.** A layered `!important` beats
  an unlayered one, so the forced-colors and reduced-motion rules that need it
  (`animation: none`, the switch and fill colours) are written after the layer.
  They remain exempt from the promise on purpose: they are accessibility
  settings of the user, not of the app. The forced-colors rule for a disabled
  button was important only to beat Teal's own rules; it is no longer, so an app
  class can change that rule (Chromium still paints a native disabled button in system colours under forced
  colours, whatever the author says; the test checks `forced-color-adjust`, which is in the same rule).
- **A prop that sets a style property no longer writes it inline.** It sets a
  variable (`--teal-prop-gap`) and a class (`teal-prop-gap`) reads it. The class
  and the variable are added together and only when the prop is given, because a
  custom property is inherited: a nested Flex without `gap` must not read its
  parent's. The caller's `style` still comes last and still works.
  `prop-style.ts` is the one place that does this.
- **Inline styles that remain are named.** Values that come from data or from
  Radix (a meter's width, a tab indicator's position, a popper's offset) stay
  inline. The browser test for the promise lists them one by one with a reason, and
  an inline style that is not listed fails it.
- **The test is the contract.** `apps/docs/tests/app-class-wins.spec.js` goes
  through every export and every slot that takes a class, declares a value for
  every property Teal's stylesheets declare, and reads the computed result, at rest
  and in hover, active and focus-visible, in light and dark, at desktop and phone
  width, with the app's sheet before and after Teal's. An export without a
  fixture fails, so a new component cannot forget the promise.

## Consequences

- This is a major release. An app with resets of its own in an unlayered sheet
  (`.shell button { ... }`) used to lose to any Teal rule that was more specific
  and now beats Teal. Such resets move into a lower layer, or are removed.
  Tailwind 3's preflight goes in `@layer tw-base { @tailwind base; }`.
- An app's `:root { --teal-... }` token override now wins in dark and in the
  palettes too, because it beats Teal's `html.dark` block. Write the dark value
  under `html.dark`, or scope the light one with `:root:not(.dark)`.
- The focus ring is a box shadow, so an app's `shadow-none` removes it. That is
  the promise working: the app owns `box-shadow`. Moving the ring to `outline`
  would keep it, but Radix sets inline `outline: none` on some parts and every
  screenshot would change, so it is a separate change.
- `tailwind-merge` in `cn()` merges nothing for `teal-u-` classes and stays for now.
- The stylesheet grows by 1.8 KB raw and 0.35 KB gzipped (74,975 to 76,807 bytes): 0.2 KB for
  the layer and the rest for the classes that replace inline styles. `check-size.mjs` allows 77.5 KB.
