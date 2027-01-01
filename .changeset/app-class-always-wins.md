---
"@kryv/teal": major
---

A class an app passes to a Teal component now always wins. All of Teal's CSS is in one cascade layer, so an app's `className` (or a slot class such as `headerClassName`) beats Teal's own class for the same property, whatever the specificity, the order of the two stylesheets, the breakpoint, the state (hover, focus, disabled) or dark mode. `@kryv/teal/styles.css` starts with `@layer teal-base,teal;` and `@kryv/teal/base.css` uses the lower layer `teal-base`.

**Moving from 1.x.** Your own unlayered CSS now beats Teal, including resets such as `button { padding: 0 }` or `*, ::before { border-width: 0 }` that used to lose. Put resets in a lower layer, or delete them. With Tailwind 3 the preflight belongs there: declare the order first, then `@layer tw-base { @tailwind base; }`, as in `@layer tw-base, teal-base, teal;`. If your app uses layers at all, declare the order before `@kryv/teal/styles.css` is imported, with resets below `teal-base` and utilities above `teal`. The new "Moving from 1.x" page in the docs has the lines for Tailwind 3 and 4.

An `:root { --teal-... }` override of yours now also applies in dark mode and the palettes, because it beats Teal's `html.dark` block. Write the dark value under `html.dark`, or scope the light one with `:root:not(.dark)`.

`gap`, `align`, `justify`, `columns`, `minChildWidth` and the spacing props of `Flex`, `Stack`, `Grid`, `Columns`, `Box` and `Masonry`, the `width` of `FloatingPanel`, `LazyImage` and `AppShellSidebar`, the `height` of `LazyImage`, `maxHeight` of `ScrollArea`, `offset` of `StickyHeader`, the `size` of a circular `Progress`, the `height` of `VirtualList` and the panel sizes of `Resizable` are set through classes and variables instead of inline styles, so a class of yours can change them. Your own `style` prop still works and still comes last. What stays inline is set by Radix and is listed, one entry at a time, in the test: the `outline: none` of menus and groups, the `pointer-events` of an open modal, and the boxes of `AspectRatio`, `ScrollArea` and `VisuallyHidden`.

The focus ring is a box shadow, so a class that sets `box-shadow` (`shadow-none`, `hover:shadow-lg`) now replaces it. Keep a visible focus style when you do. The forced-colors rule for a disabled `Button` and `IconButton` is no longer `!important`, so a class can change it (a browser may still paint a native disabled button in system colours). Forced-colors and reduced-motion rules for switches, fills and animation stay important on purpose.
