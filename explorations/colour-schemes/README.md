# Teal colour exploration

A senior design-system review compares identical, working screens and verifies the rendered colour relationships. The starting material is the canonical token source, the components and CSS that paint the interface, and screenshots of the previous light and dark themes. Use the same controls, synthetic data, and voxel scene for the comparison.

The owner selected Mist and forest for light mode and Deeper green for dark mode, then supplied the revised values in [final.css](final.css). The package generator uses [token-source.mjs](../../packages/teal/token-source.mjs) as the canonical source. The retained CSS records the owner's input.

## What changed

- Light canvas and cards moved from `#f7edd4` and `#f7f0de` to `#edf4f5` and `#f8fbfb`. The surface, table header, and background have separate values. The dark canvas and surface moved from `#061015` and `#0d1e26` to `#02110b` and `#091b15`.
- The old dark chart used `#2dd4bf` for both the first and fourth series. Default categorical charts now use the five product accents. Bars and legends retain series names, and the data table carries exact values. Grid and axis strokes are decorative, so their contrast is outside the non-text gate. Axis labels and data marks are checked.
- Info uses slate blue in alerts, badges, toasts, notification dots, status dots, empty states, and logs. Success retains its green and the visible text, check icon, or trend direction relevant to each component.
- Control outlines were too faint over the old surfaces. The winning tones surfaced the same issue in normal and invalid fields, including borders as low as 1.17:1 and focus at 1.37:1. Controls use the existing strong boundary, focus takes precedence over the low-opacity validation halo, and the hovered error link uses the existing error-dim colour. The final comparison measured zero failures over 223 light and 225 dark pairs. The permanent tests use the rendered docs modules and the package's existing semantic pair tests.
- Removed the docs-only dark palette, tinted stock shadows, cream and amber voxel paints, the hard-coded Timeline warning paint, the warm lightbox sample gradient, and static demo greys. The `garden` identifier still works with a pale green surface and its established accent. Domain imagery and caller-supplied colours remain controlled by the caller.

## Verification

After building the package, run the colour-vision check.

```bash
npm run check:vision
```

The script applies the full-severity Machado, Oliveira and Fernandes matrices in linear sRGB and reports minima in OKLab units multiplied by 100. It checks adjacent chart pairs in palette order, including the last and first colours where the cycle repeats. Labels, alert icons, and the chart table carry meaning even when colours appear close. [Machado et al.](https://lume.ufrgs.br/handle/10183/27630)

| Theme | Closest simulated statuses | Floor | Closest simulated adjacent chart series | Floor |
| --- | --- | ---: | --- | ---: |
| Light | 3.51, Success and Danger (deuteranopia) | 3.4 | 4.67, Photos and Yang (tritanopia) | 4.5 |
| Dark | 2.79, Danger and Stale (protanopia) | 2.7 | 10.86, Yang and Trict (deuteranopia) | 10.5 |

The darker red raises light Warning and Danger from 1.13 to 6.65 under deuteranopia. The deeper magenta raises dark Home and Photos from 1.84 to 12.16 under deuteranopia.

The pinned browser tests in [colour-contrast.spec.js](../../apps/docs/tests/colour-contrast.spec.js) check the rendered form, invalid focus, button text, chart marks and labels, error summary, and foundations swatches in both themes. The existing forced-colours browser test also checks the invalid field's system focus outline. Text uses 4.5:1, large text uses 3:1, and required UI graphics, control boundaries, and focus use 3:1. Disabled controls and decorative dividers are exempt. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

Radix informed the grouping by interaction role, Primer the reuse of semantic roles across modes, and Carbon the separation between canvas and layers. [Radix scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) · [Primer color usage](https://primer.style/product/getting-started/foundations/color-usage/) · [Carbon color guidance](https://www.carbondesignsystem.com/building-blocks/foundations/color/guidelines)

## Consumer findings

| Consumer | What updates on upgrade | Overrides to review |
| --- | --- | --- |
| Home, including the Yang, Trict, Photos and Twinkle surfaces | Teal modules and pages that reference default tokens adopt the new scheme. The picker still accepts `safari` and `garden`, and Home mirrors the selection to account preferences. | The committed `apps/web/src/index.css` still has cream translucent fills (for example `rgb(248 244 225 / 88%)`), its own shadows and product accents, and navy scene colours and panel fills (`#050f1e` and `rgb(13 30 38 / 82%)`). The palette picker remains meaningful for users who choose the mint wash. Its light accent difference is smaller now that the default is forest. |
| Floun | Its committed dependency pins 0.3.0. | `floun/src/App.css` uses legacy RGB channels like `--color-background` and `--color-primary`, plus popup-specific radial glows and gradients. An upgrade needs a separate pass over those aliases and the popup frame. |
| Landing page | Components and site aliases that inherit Teal get the new values when the package is upgraded. | `src/index.css` overrides the default surface stack in both modes. Dark mode also overrides ink and primary, and the site keeps fixed accent-dim and secondary-text colours. |
| Mercury, Daedalus, and other consumers | Default tokens, control boundaries, info treatment, and chart swatches change on upgrade. | Consumer-provided overlays, explicit chart series colours, and theme CSS may take precedence. |
