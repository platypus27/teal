---
"@kryv/teal": minor
---

Give every component a softer look. Layers that float (menus, dialogs, bars, toasts, tooltips) are now matte glass, and content (cards, tables, forms, charts) is solid with soft depth. Component APIs and keyboard behaviour stay compatible.

What to know when you upgrade:

- Update visual baselines. Corners, shadows, borders and hover colours changed in almost every component.
- Set `data-teal-glass="off"` on the root element when the browser draws without a GPU, or when more than four blurred surfaces sit over a moving scene. Reduced transparency, forced colours and browsers without `backdrop-filter` get solid surfaces automatically.
- Override the `--teal-glass-*` and `--teal-depth-*` tokens instead of the inner styles of a component.
- Charts tell series apart by marker, dash or texture as well as colour. `BarChart`, `LineChart` and `ScatterChart` redraw to fit a narrow space, and their axes end on a round value past the data. `RadarChart` and `ScatterChart` show a legend when they have more than one series; pass `showLegend={false}` to hide it. They and `CalendarHeatmap` now have a wrapping `div`, while `ref` and `className` still go to the `svg`.
- `CodeBlock` follows the theme instead of inverting it, and `QrCode` is always dark on white.
- In right-to-left pages, arrows, progress and the keys of `Carousel` and `Resizable` follow the reading direction. Charts, code and logs stay left to right.

Fixes: gauge arcs above 50%, heatmap labels that overlapped, hover that was invisible on dark cards, long names that pushed content out of its card on a phone, and progress that vanished in forced colours.
