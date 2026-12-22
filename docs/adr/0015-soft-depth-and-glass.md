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
- **Tint and brightness are set by measurement.** The backdrop is blurred, then
  lightened by day and darkened by night before the tint goes on. That moves it
  away from the text colour and allows a more see-through tint at the same
  contrast. Light glass adds no saturation, because over sand it would turn
  cream. `apps/docs/tests/surfaces.spec.js` measures painted pixels.
- **Status chips on glass have an opaque base**, because a tint on a tint
  depends on what is behind both.
- **No glass on glass.** A nested glass layer, or a popup over an open dialog,
  is solid. The dialog scrim dims and does not blur.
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
- The ecosystem rail keeps its geometry and takes its colour, edge, and blur from
  the glass tokens.
- The tooltip has no arrow, because an arrow cannot join a blurred surface
  without a visible seam.
- The switch thumb still travels with a margin transition (ADR 0011). Every other
  new motion uses transform and opacity.
