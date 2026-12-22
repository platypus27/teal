---
"@kryv/teal": patch
---

Whiter glass in light mode. Panels, bars, menus, popovers and dialogs over art or colour now read as white instead of grey, and text on them has more contrast. The material does not change in dark mode.

The outline of fields, checkboxes and secondary buttons inside glass now keeps 3:1 against the glass, in light and dark mode. It ignored the stronger outline that glass sets. If your app sets its own border colour on `Input` for this, you can remove it.
