# 0015. Soft depth and glass

- Status: Proposed
- Date: 2026-12-22
- Updates [ADR 0008](0008-ecosystem-rail-brand-defaults.md): rail skin values only
- Builds on [ADR 0014](0014-mist-and-forest-palette.md)

## Context

Every Teal surface had a border and a shadow, so nothing stood out. Popups,
bars, and dialogs each mixed their own translucent colour and blur. Home draws
a moving 3D scene behind its panels, so any see-through surface must keep its
text readable over a backdrop we do not control, and must stay cheap to draw.

## Decision

- **Depth replaces borders on content.** Four levels, `--teal-depth-1` to
  `--teal-depth-4`: resting content, controls and docked bars, floating layers,
  and modal layers. Fields, choice controls, and secondary buttons keep the
  strong boundary from ADR 0014.
- **Glass is one material**, the `teal-glass` class over `--teal-glass-*`
  tokens. Only layers that float use it. Content stays solid.
- **Glass must show what is behind it**, in two strengths. Clear (72% tint by
  day, 60% by night) is for panels, bars, rails, and toasts. Thick (78% and 66%)
  is for menus and dialogs.
- **Dialogs and popups blur far more**, 72px against 12px. At 12px a primary button
  behind one stayed readable as a smudge: lightness (CIELAB L*) changed by 11
  to 19 within 40px. The limit is 2 over a button or a striped table and 3 over
  Home's art, and 72px stays within both. Large areas of light and shade still come
  through. Panels, toolbars and tooltips keep
  12px.
- **Legibility comes from ink, not tint.** Inside glass, muted text uses
  `--teal-glass-muted`. Control outlines follow it on clear glass and move a third
  of the way to it on thick glass, so they keep 3:1 over pure black and white. The
  active item of a rail or sidebar has a solid base.
- **Filters are set by measurement.** The backdrop is blurred, then lightened by
  day and darkened by night, which moves it away from the ink. By day the
  brightness is 1.6 everywhere. At 1.05, which menus, bars and panels had first, a
  panel over art read as grey. A modal looks at the page through the scrim, so by
  day its own brightness (2.1) gives back the light the scrim takes, and a dialog is
  as white as a menu.
- **A layer over a pale page is plain white.** Its rim and shadow set it apart, and
  they do not depend on the glass. Only darker things behind it show through.
- **Light glass is neutral.** The tint is white with a trace of grey (4%), and most of
  the backdrop's colour is taken out, so warm light does not turn the panel
  cream and a cool tint does not turn it blue. The cost is that a colourful
  object behind a light panel shows mostly as a shape. The painted panel stays
  between -2 and 1.5 in CIELAB b*, and within 2 in a*.
- **Glass is matte.** The edge is one even hairline. There is no gradient, inner
  highlight, or lit top edge, because those read as reflection. On dark, solid
  buttons lose their coloured glow and light edge, depth loses its outer ring,
  and the tooltip is smoked glass instead of a pale slab.
- **No bare status colour on glass.** Status goes in a Badge, or in ink beside a
  coloured icon. Where a component has only red text, such as a field error or a
  danger menu item without an icon, thick glass mixes the red towards ink and
  clear glass uses plain ink.
- `apps/docs/tests/surfaces.spec.js` checks all of this in painted pixels: 4.5:1
  for text over art and content, 4.5:1 for main text over pure black and white,
  3:1 for icons, the share of the backdrop that comes through, neutral colour over
  sand, haze and the app bar, and the matte finish.
- **No glass on glass.** A nested glass layer is solid, and so is a popup over an
  open dialog. The dialog scrim dims and does not blur. A photo viewer uses the
  darker `--teal-scrim-media`, because white text and the picture itself need it.
- **One recipe per kind of layer.** `packages/teal/src/layer-classes.ts` holds the
  popup, row, bar, panel, modal, scrim and tooltip classes. A component adds only
  its size, padding and position. `layer-styles.test.ts` fails when a component
  brings its own blur, scrim or see-through surface.
- **Floating decides, not the name.** A bar is glass while content scrolls under
  it. The same bar in the flow of the page is solid, and so are form controls. That
  covers a TopBar that is not sticky and a Sidebar that is docked. Inside a glass
  panel such a bar has no fill, so the panel shows. The ecosystem rail stays glass.
- **Content has recipes too.** `packages/teal/src/content-classes.ts` holds the
  card, the sunken pane for code and logs, the hover and the selection. Hover is a
  trace of ink, because the old hover colour equals the card colour in dark mode.
  CodeBlock no longer inverts the theme.
- **Charts do not rely on colour.** `chart-marks.tsx` gives each series a marker, a
  dash and a texture beside its colour from ADR 0014. A chart redraws at the width
  it has, so its text keeps its size on a phone, and its axis ends on a round value
  past the data.
- **Charts, code and logs read from left to right** in every language. Arrows,
  progress and sliding parts follow the reading direction.
- **A QR code is always dark on white**, because many scanners cannot read an
  inverted one.
- **Glass turns solid** for reduced transparency, forced colours, browsers
  without `backdrop-filter`, and `data-teal-glass='off'` on the root element.
- **The focus ring has two tones**: a 2px gap in the surface colour, then a 2px
  primary ring. The flush ring it replaces could vanish against a primary button
  or against art.
- **Radii** are 11px for controls, 18px for cards, and 22px for dialogs.

## Consequences

- Show at most four blurred surfaces over a moving scene. Compositing cost grows
  with blurred area: without a GPU, each 336 by 200 pixel panel adds about 2 ms
  to a frame, so an app that detects software rendering should switch glass off.
  The wide blur draws a 512 by 520 pixel dialog in 0.33 ms with a GPU (0.26 ms at
  12px) and in 19 ms without one (14 ms at 12px). Without a GPU, Chromium also lets a faint sharp copy of the page
  through a blur of 24px or more when the pixel ratio is above 1.
- Teal's stylesheet works without Tailwind in the app. The build gives each
  Tailwind variable a fallback where it is read. Teal sets none of them itself: a
  first try in a cascade layer broke the app's own Tailwind 4 classes.
  `class-rules.test.ts` fails when a class has no rule, when a variable has no
  fallback, or when a one-sided border leaves the other sides to the browser.
- The ecosystem rail keeps its geometry and takes its colour, edge, and blur from
  the glass tokens.
- The ecosystem drawer and the settings shell no longer carry
  `--teal-shadow-voxel`, and the settings group labels are in sentence case. This
  replaces those two details of [ADR 0007](0007-voxel-world-palette.md). The token
  stays for apps that use it.
- The tooltip has no arrow, because an arrow cannot join a blurred surface
  without a visible seam.
- The switch thumb still travels with a margin transition (ADR 0011). Every other
  new motion uses transform and opacity.
