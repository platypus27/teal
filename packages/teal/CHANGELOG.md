# @kryv/teal

## 2.0.0

### Major Changes

- abac4c9: A class an app passes to a Teal component now always wins. All of Teal's CSS is in one cascade layer, so an app's `className` (or a slot class such as `headerClassName`) beats Teal's own class for the same property, whatever the specificity, the order of the two stylesheets, the breakpoint, the state (hover, focus, disabled) or dark mode. `@kryv/teal/styles.css` starts with `@layer teal-base,teal;` and `@kryv/teal/base.css` uses the lower layer `teal-base`.
  
  **Moving from 1.x.** Your own unlayered CSS now beats Teal, including resets such as `button { padding: 0 }` or `*, ::before { border-width: 0 }` that used to lose. Put resets in a lower layer, or delete them. With Tailwind 3 the preflight belongs there: declare the order first, then `@layer tw-base { @tailwind base; }`, as in `@layer tw-base, teal-base, teal;`. If your app uses layers at all, declare the order before `@kryv/teal/styles.css` is imported, with resets below `teal-base` and utilities above `teal`. The new "Moving from 1.x" page in the docs has the lines for Tailwind 3 and 4.
  
  An `:root { --teal-... }` override of yours now also applies in dark mode and the palettes, because it beats Teal's `html.dark` block. Write the dark value under `html.dark`, or scope the light one with `:root:not(.dark)`.
  
  `gap`, `align`, `justify`, `columns`, `minChildWidth` and the spacing props of `Flex`, `Stack`, `Grid`, `Columns`, `Box` and `Masonry`, the `width` of `FloatingPanel`, `LazyImage` and `AppShellSidebar`, the `height` of `LazyImage`, `maxHeight` of `ScrollArea`, `offset` of `StickyHeader`, the `size` of a circular `Progress`, the `height` of `VirtualList` and the panel sizes of `Resizable` are set through classes and variables instead of inline styles, so a class of yours can change them. Your own `style` prop still works and still comes last. What stays inline is set by Radix and is listed, one entry at a time, in the test: the `outline: none` of menus and groups, the `pointer-events` of an open modal, and the boxes of `AspectRatio`, `ScrollArea` and `VisuallyHidden`.
  
  The focus ring is a box shadow, so a class that sets `box-shadow` (`shadow-none`, `hover:shadow-lg`) now replaces it. Keep a visible focus style when you do. The forced-colors rule for a disabled `Button` and `IconButton` is no longer `!important`, so a class can change it (a browser may still paint a native disabled button in system colours). Forced-colors and reduced-motion rules for switches, fills and animation stay important on purpose.

## 1.6.2

### Patch Changes

- d9ff5c1: Whiter glass in light mode. Panels, bars, menus, popovers and dialogs over art or colour now read as white instead of grey, and text on them has more contrast. The material does not change in dark mode.
  
  The outline of fields, checkboxes and secondary buttons inside glass now keeps 3:1 against the glass, in light and dark mode. It ignored the stronger outline that glass sets. If your app sets its own border colour on `Input` for this, you can remove it.

## 1.6.1

### Patch Changes

- 27e41c4: Clean glass, centred controls and solid bars.
  
  - The buttons inside `Input` sit in the middle of the field again. They were 16px low with reduced motion, and in any app without its own Tailwind. The same fix centres dialogs, `Combobox` and `DatePicker` icons and the arrows of `Carousel` and `Lightbox` there. If your app has its own `transform` on `.teal-dialog-content`, you can remove it.
  - Menus, popovers and dialogs blur what is behind them much more, so a button or table row no longer shows as a smudge under the text. Panels, toolbars and tooltips stay as they were. The new token is `--teal-glass-blur-wide`. If you override `--teal-glass-blur` for these layers, set the new token too.
  - `TopBar` with `sticky={false}` and a `Sidebar` without `floating` are solid. Inside a glass header or panel they have no fill, so the glass shows.
  - `SubNav`, `NumberInput`, `SettingsShell` and `EcosystemShell` no longer draw thick borders on other sides in an app without a CSS reset.

## 1.6.0

### Minor Changes

- 05fb8a5: Give every component a softer look. Layers that float (menus, dialogs, bars, toasts, tooltips) are now matte glass, and content (cards, tables, forms, charts) is solid with soft depth. Component APIs and keyboard behaviour stay compatible.
  
  What to know when you upgrade:
  
  - Update visual baselines. Corners, shadows, borders and hover colours changed in almost every component.
  - Set `data-teal-glass="off"` on the root element when the browser draws without a GPU, or when more than four blurred surfaces sit over a moving scene. Reduced transparency, forced colours and browsers without `backdrop-filter` get solid surfaces automatically.
  - Override the `--teal-glass-*` and `--teal-depth-*` tokens instead of the inner styles of a component.
  - Charts tell series apart by marker, dash or texture as well as colour. `BarChart`, `LineChart` and `ScatterChart` redraw to fit a narrow space, and their axes end on a round value past the data. `RadarChart` and `ScatterChart` show a legend when they have more than one series; pass `showLegend={false}` to hide it. They and `CalendarHeatmap` now have a wrapping `div`, while `ref` and `className` still go to the `svg`.
  - `CodeBlock` follows the theme instead of inverting it, and `QrCode` is always dark on white.
  - In right-to-left pages, arrows, progress and the keys of `Carousel` and `Resizable` follow the reading direction. Charts, code and logs stay left to right.
  
  Fixes: gauge arcs above 50%, heatmap labels that overlapped, hover that was invisible on dark cards, long names that pushed content out of its card on a phone, and progress that vanished in forced colours.

## 1.5.0

### Minor Changes

- 1116d9c: Refresh the default colours with mist and forest in light mode and deeper green in dark mode. Info feedback now uses slate blue, and categorical charts use the five product accents. Token names and component APIs stay the same.

## 1.4.0

### Minor Changes

- 16c7bd0: Add touch-size and focus-return options for Button, Dialog and AlertDialog. `Button` and `IconButton` accept `size="touch"` (a 44px minimum target). `Dialog` accepts `closeSize` for its close button and `restoreFocus` (default `true`) to return focus to the element that opened it, so a state-driven dialog without a trigger no longer drops focus to the page. `AlertDialog` accepts `buttonSize` for its default actions, `restoreFocusRef` for where focus goes when its trigger has been removed, and `onCloseAutoFocus`. `Dialog`'s `restoreFocusRef` is now skipped when its element has left the document, falling back to the opener.

### Patch Changes

- 16c7bd0: Update `lucide-react` to 1.85.0 and `tailwind-merge` to 3.7.2. tailwind-merge 3.7.2 restores the 3.7.0 behavior where a font size such as `text-sm` removes a preceding `leading-*` class.

## 1.3.2

### Patch Changes

- 57b3b02: Update Lucide React and Tailwind Merge to pick up upstream icon and class-merging improvements.

## 1.3.1

### Patch Changes

- e95b235: Fix the single-select Combobox label when its controlled `value` changes. The input shows the selected label as soon as the option is available. Refreshing options preserves an active search query even when the new options omit the selected value.
- e95b235: Fix overlay layering: menus, selects, comboboxes, and other popups opened from inside a Dialog (or drawer or bottom sheet) rendered underneath it, because `--teal-z-popover` (40) sat below `--teal-z-dialog` (51); the popup is portaled to the body, so the dialog surface covered it and its items could not be clicked. The z scale now stacks popup layers above the dialog surface: overlay (50), dialog (51), popover (52), toast (60), tooltip (70). Consumers who lifted menus to the tooltip layer to work around the bug (the Home shell rule `[role='menu'] { z-index: var(--teal-z-tooltip) }`, for example) can delete that override after upgrading.
- f4b57e8: Raise the runtime dependency floors to the current Radix UI primitives (accordion 1.3, dropdown and context menus 2.2/2.4, navigation menu 1.4, popover 1.3, select 2.4, slider 1.6, tooltip 1.4, and the rest of the suite), `lucide-react` 1.70, and `tailwind-merge` 3.7. Component APIs are unchanged.

## 1.3.0

### Minor Changes

- d177410: Add named palettes as an additive selection layer over the existing light and
  dark modes. `safari` stays the default and emits no `data-palette` attribute, so
  default rendering is unchanged. The new `garden` palette overrides
  `--teal-color-surface` and `--teal-color-primary` under
  `data-palette='garden'` in both light and dark, inheriting every other token.
  `ThemeProvider` gains optional `palette` and `paletteStorageKey` props and
  `palette`/`setPalette` on the theme context, persisting the choice to
  localStorage and removing the attribute for the default palette. The two new
  context members are optional in the exported `ThemeContextValue` type so a
  hand-built or mocked 1.2.0-shaped context still typechecks; the provider
  always supplies both at runtime. See the
  package README and `docs/palette-release-prep.md` for the attribute contract,
  supported names, capability detection, and the release checklist.
- 94342c6: Skip the trigger focus-restore when an ecosystem drawer destination is picked or an account-menu sign-out action runs: those closes navigate or replace the surface, and the consumer owns the next focus move. `Dialog` gains an optional `onCloseAutoFocus` hook (call `event.preventDefault()` to take over close focus); drawer Escape/close-button closes and plain menu items keep restoring focus to their triggers.
  
  Consumers of the previous behavior can delete their workarounds once they consume this release: Home drops the route-focus MutationObserver/veil path for the drawer (its plain route focus remains) and the sign-out focus guard in App.tsx, and removes the two teal-workarounds.md entries.

### Patch Changes

- c14622c: Fix Switch and Button states that misread in dark mode and high contrast. An unchecked Switch no longer fills its track with the primary container color in dark mode, which made it look switched on; the off state now follows the Material 3 pattern with an outline track on a neutral surface container and a smaller outline-colored thumb, so off reads as off in light, dark, and forced-colors modes, where the switch thumb, checked track, and disabled buttons resolve to system colors with authority over the state utilities. The checked thumb now uses the on-primary token so it keeps at least 3:1 contrast with the primary track in both themes, the thumb sits at a 1px inset inside the track in both states and sizes and moves logically in RTL, and a subtle Material 3 state layer restores hover feedback on enabled switches. Button and IconButton disabled states no longer rely on opacity alone, which kept a dimmed primary looking active on dark surfaces; disabled buttons now use an explicit on-surface treatment (12% container, 38% content, no border or shadow) with a not-allowed cursor. Disabled buttons now also receive pointer events, so tooltips work and clicks no longer pass through to elements underneath; hover and press feedback stay suppressed on disabled buttons while links composed via asChild keep theirs.
- f1ce2ac: Reject markdown link targets whose first path segment decodes to a slash, backslash, or ASCII control character, including multiply-encoded forms such as `/%2525252F/evil.com` and dot-hidden forms such as `/./%2F/evil.com`, which a server that decodes before redirecting could turn into a protocol-relative URL, and reject absolute URLs with userinfo such as `https://evil.com@good.com` from MarkdownView and the RichTextEditor preview. Encoded slashes later in the path, such as `/a/%2F/b`, remain allowed.
- fadae14: Harden link rendering in MarkdownView and the RichTextEditor preview against URL allowlist bypasses. Links now resolve against the document origin: `https:` and same-origin links (including relative paths like `./page` or `?tab=2`) render, `mailto:` links render with `cc`/`bcc`/`body` stripped, and protocol-relative (`//`, `/.//`), backslash, whitespace/control/zero-width-prefixed, numeric-entity, and percent-encoded scheme tricks are rejected. `http:` and `tel:` render only when passed via the new `allowedLinkSchemes` prop, and apps can narrow links further with the new `isAllowedHref` prop. Absolute links render with `rel="noreferrer"`, matching `Link`.

## 1.2.0

### Minor Changes

- bc07ada: Add the `VoxelMotif` module and a `LauncherCard` media slot. `VoxelMotif` renders the six approved per-product voxel landmarks (home lighthouse, photos tree/windmill, yang beacon, trict chart, twinkle fireflies) as one scalable SVG, ported from the redesign-2026 mockup geometry; `LauncherCard` gains an optional `media` block above the icon/label row for motif thumbnails.

## 1.1.3

### Patch Changes

- 765945e: Strengthen the Sidebar visual hierarchy: the full-mode active item now uses a more visible `bg-primary/15` tint with a subtle inset `ring-primary/20` boundary, and sidebar sections are separated by wider spacing plus a subtle `var(--teal-border-subtle)` hairline divider above non-first sections.

## 1.1.2

### Patch Changes

- 0ac05bc: SettingsShell now renders the page title as an `<h1>` (was a hardcoded `<h2>`). The shell is the top-level page surface in every consumer, so the settings workspace gains a proper page-level heading; visual styling is unchanged (same utility classes).

## 1.1.1

### Patch Changes

- 05901c0: Align the EcosystemShell rail skin with Home's rendered rail: adopt Home's glass surface recipe values (2px primary border at 25%, 1px primary outline ring at 10%, 16px radius, translucent white background over a 12px backdrop blur, deep drop shadow, 55% black background in dark mode). Teal 1.1.0 shipped the pre-recipe override values (32px radius, 24px blur, 1px border), so yang/trict/photos rendered a subtly different pill than Home; with this patch all consumers render Home's production rail exactly.

## 1.1.0

### Minor Changes

- 04f99a0: Make Home's production navigation rail the ecosystem standard (ADR 0008).
  `EcosystemShell` now renders the new `EcosystemBrand` by default — the Kryv
  mark with the wordmark reveal, artwork inlined so consumers need no asset
  plumbing — and the stock rail is the floating glass-pill overlay (14rem hover
  expansion, wordmark reveal) previously hand-rolled in Home's CSS, using the
  same class names so existing per-app overrides can be deleted with zero
  visual change. New `catalogIcon`/`CATALOG_ICONS` map every app-catalog icon
  name and app id to the canonical glyph Home uses (house→House, gauge→Gauge,
  images→Camera, candlestick-chart→LineChart, sparkles→Sparkles);
  `EcosystemRail` resolves Home and destination icons through it when no
  explicit `icon` is given, and explicit per-item icons still win. Note for
  upgraders: the rail is now an overlay, so main-region content must clear the
  collapsed 5rem rail in desktop layouts.

## 1.0.0

### Major Changes

- aaf457a: Revalue the design tokens for the voxel-world redesign (ADR 0007). Surfaces
  move to warm cream glass by day and deep teal glass by night, ink and borders
  follow the new palette, status colors are revalued (warning's and success's
  day values are darkened to keep WCAG AA on tinted chips), and radii revalue to the
  10/14/20/28px scale with motion tokens at 160/320/600ms on a shared ease
  curve. New tokens: per-product accents
  (`--teal-color-product-{home,photos,yang,trict,twinkle}`),
  `--teal-color-stale`, `--teal-radius-xl`, `--teal-motion-{med,slow,ease}`, and
  the theme-aware `--teal-shadow-voxel` bevel. All existing token names keep
  their roles, so components reskin automatically through CSS variables and
  `teal-u-*` utilities; the visual change itself is breaking.

### Minor Changes

- aaf457a: Add the voxel-world component layer (ADR 0007 components addendum).
  `ThemeProvider` + `useTheme` own the ecosystem-wide light/dark/system
  preference: the choice persists to localStorage (configurable `storageKey`),
  system tracks `prefers-color-scheme` live, and the resolved theme is applied
  as the `dark` class on the document root; storage and matchMedia are guarded
  for SSR. `ThemeToggle` becomes controlled when rendered inside a provider and
  keeps its previous uncontrolled behavior otherwise. `EcosystemShell` assembles
  the shared ecosystem chrome — the `EcosystemRail` with brand, Home, and
  health-dotted destinations, a composed settings + `AccountMenu` footer, a top
  bar slot, a scrolling main region, and a mobile `Dialog` drawer with the voxel
  bevel shadow. `SettingsShell` is the unified settings layout: a sections nav
  (anchors for `href` items, buttons for `onSelect`, `aria-current` and a
  product-accent edge on the current item) beside a content panel with step-up
  notice and save bar slots.

## 0.6.0

### Minor Changes

- cabcc0b: Ship a `"use client"` directive on every dist module so React Server Component
  consumers (Next.js App Router and friends) can import components from server
  files, and guard the directive in the packed-package verification.
- 570b3f2: Add right-to-left support: all layout classes now use CSS logical properties
  (ps/pe, start/end, ms/me, border-s/e, rounded-s/e) so components mirror
  automatically under `dir="rtl"`, tree and menu depth indents indent from the
  start side, and the DatePicker day grid flips its horizontal arrow keys to
  match the drawn layout. Left-to-right rendering is pixel-identical.
- cabcc0b: Ship the package as per-module ES modules instead of one bundled barrel:
  consumers' bundlers now parse and tree-shake only the components they import
  instead of the whole ~400 KB library. dist also ships JavaScript source maps,
  the package exports `./package.json`, and CI enforces size budgets on the total
  dist JS, the largest module, and styles.css.
- 4ff9fbd: Forward refs on all remaining public components: AccountMenu, AppSwitcher, Chip,
  Command, EcosystemRail, FileUpload, Menu, Menubar, NavigationMenu,
  PermissionMatrix, Popconfirm, Popover, Tooltip, and TreeView. Each ref lands on
  the element that carries the component's `className` — the root element for
  always-rendered components and the popup surface for overlay components.

### Patch Changes

- a7b36a0: Fix keyboard and screen-reader gaps in interactive widgets: TreeSelect now keeps a
  roving tabindex in its tree and columns popovers (no more keyboard dead end when
  deferred focus loses the race) and skips disabled items during arrow navigation;
  RichTextEditor adds Cmd/Ctrl+B and Cmd/Ctrl+I shortcuts, aria-pressed state on its
  toolbar toggles, and a live-region announcement for formatting actions; toast ids
  are unique across server requests; GanttChart month labels use Intl locale data.

## 0.5.2

### Patch Changes

- 61c3c69: fix: ship dist/ in the published npm tarball

  The 0.5.0 and 0.5.1 tarballs omitted `dist/` entirely because the CI release job ran `changeset publish` without building the library first, so consumers could not resolve `main`, `types`, or any `exports` target. The release job now builds `@kryv/teal` before publishing, and the package builds in `prepublishOnly` so every publish route regenerates `dist/`.

- 32728aa: **This release intentionally ships a breaking change.** Authentik is retired across the Kryv ecosystem, so the generated Authentik theming adapter is removed entirely (maintainer-approved semver exception for this patch, same precedent as 0.5.1).

  - Delete the `@kryv/teal/authentik.css` export, `packages/teal/authentik-source.mjs`, `scripts/generate-authentik.mjs`, `src/authentik.css`, the `test/authentik/` Playwright fixture and its 25 reference screenshots, and the `fixture:authentik*` / `capture:authentik` package scripts.
  - The packed-consumer verification no longer expects `dist/authentik.css`.
  - The docs site Foundations page drops the "Authentik adapter" section.

  Consumers branding an Authentik deployment should pin their last generated `authentik.css` copy locally; no replacement ships in this package.

## 0.5.1

### Patch Changes

- def5118: **0.5.1 intentionally ships breaking changes.** The library consolidates 33 overlapping components into 24 merged ones; old component names are deleted with no alias re-exports (maintainer-approved semver exception for this patch). Migrate with the table below.

  ### Migration table

  | Removed component(s)                                             | Use instead                                                                                                   |
  | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
  | `MonthPicker`, `YearPicker`, `DateTimePicker`, `DateRangePicker` | `DatePicker` with `mode="month" \| "year" \| "datetime"` and/or `selection="range"`                           |
  | `Cascader`                                                       | `TreeSelect` with `display="columns"` (emits full path `string[]`; `display="tree"` emits leaf `string`)      |
  | `SegmentedControl`                                               | `ToggleGroup` with `variant="segmented"`                                                                      |
  | `FullscreenDialog`, `Drawer`, `BottomSheet`                      | `Dialog` with `placement="fullscreen" \| "left" \| "right" \| "bottom"` (`BottomSheet`'s `snap` carries over) |
  | `Banner`, `Callout`                                              | `Alert` with `appearance="banner" \| "callout"`                                                               |
  | `RangeSlider`                                                    | `Slider` with `range` / `value: [number, number]`                                                             |
  | `DataTable`                                                      | `Table` (absorbs sorting + row-selection props; `DataTableColumn` shape)                                      |
  | `ContextMenu`                                                    | `Menu` with `mode="context"`                                                                                  |
  | `Result`                                                         | `EmptyState` with optional `status`                                                                           |
  | `TableOfContents`                                                | `AnchorNav` with nested `items`                                                                               |
  | `AreaChart`                                                      | `LineChart` with `type="area"` (+ `stacked`)                                                                  |
  | `VerticalNav`, `SideRail`                                        | `Sidebar` with `collapsed` / `mode="rail" \| "full"`                                                          |
  | `PulseDot`                                                       | `StatusDot` with `pulse`                                                                                      |
  | `RadioCard`                                                      | `RadioGroup` with `variant="card"`                                                                            |
  | `CheckboxCard`                                                   | `Checkbox` with `variant="card"`                                                                              |
  | `MultiSelect`                                                    | `Combobox` with `multiple`                                                                                    |
  | `AutosizeTextarea`                                               | `TextArea` with `autosize` (+ `minRows`/`maxRows`)                                                            |
  | `HoverCard`                                                      | `Popover` with `openOn="hover"`                                                                               |
  | `SpeedDial`                                                      | `FloatingActionButton` with `actions[]`                                                                       |
  | `ProgressCircle`                                                 | `Progress` with `shape="circle"`                                                                              |
  | `Panel`, `GlassPanel`                                            | `Card` with `title`/`actions` header props and `variant="glass"`                                              |
  | `SearchOverlay`                                                  | `Command` (render-prop/children API absorbed)                                                                 |
  | `MegaMenu`                                                       | `NavigationMenu`                                                                                              |
  | `SearchInput`, `PasswordInput`                                   | `Input` with `clearable` / `loading`, and built-in reveal for `type="password"`                               |

  ### Behavioral changes to note when migrating

  - `Slider`'s `onValueChange` now emits a scalar `number` for single sliders (previously a single-element array); range mode emits `[number, number]`.
  - `Result`'s `actions` prop is renamed to `action` on `EmptyState`.
  - `Sidebar`'s full-mode content area is now focusable (`tabIndex=0`), adding one tab stop for keyboard users.
  - `NavigationMenu` (absorbing `MegaMenu`) uses Radix's keyboard model: arrows move between triggers, Enter/Space/click/hover open panels, Tab moves within content, Escape closes — replacing MegaMenu's hand-rolled in-panel arrow navigation.
  - `NumberInput`'s default field height grows from 40px to 48px so the joined steppers meet the 24px minimum target size.
  - `DatePicker`'s popover renders inline rather than in a portal.
  - `Combobox`'s `onValueChange` is typed as a union: `(value: string) => void` in single mode, `(value: string[]) => void` with `multiple`.

  ### Fixed

  - ButtonGroup: selected option now gets an elevated accent treatment so the active selection is obvious.
  - ActionBar: bottom corners are rounded to match the surrounding surface.
  - NumberInput: steppers are a compact joined control with tighter spacing.
  - InputGroup: focus highlight now matches the standalone input treatment.
  - PhoneInput: country picker rebuilt on the shared Radix popover, consistent with the other dropdowns.
  - Tooltip: accepts `placement` as an alias for `side`.
  - BlockingOverlay: scrim strengthened for legibility.
  - OfflineBanner: restyled with warning emphasis for legibility.
  - Table: bulk-selection checkbox now matches the standard Checkbox visuals.
  - Combobox: clicking the open dropdown's input now closes it (toggle close).
  - Input: the loading spinner occupies the same trailing slot as the clear button — no more broken/jumping loading indicator.
  - Card (`variant="glass"`): higher-opacity surface, stronger blur, and token text colors so glass content stays legible.
  - FunnelChart: labels stay inside or beside narrow bands instead of overflowing.
  - GaugeChart: zones draw over a track with full-opacity caps.
  - PieChart: the label halo (weird shadow) is gone.
  - OrgChart: connectors stay centered across differing node widths.
  - Tour: highlight and popover now portal to `document.body`, so tours work inside transformed ancestors.
  - DatePicker range selection: the selected range renders as a connected band instead of circles at the ends with boxes between.

## 0.5.0

### Minor Changes

- a65fbb0: Grow the catalog from 96 to 200 modules. New additions span every group: charts (LineChart, AreaChart, BarChart, PieChart, ScatterChart, RadarChart, Heatmap, CalendarHeatmap, FunnelChart, GaugeChart, ChartContainer), data displays (KanbanBoard, GanttChart, OrgChart, TreeGrid, ActivityFeed, CommentThread, JsonViewer, DiffViewer, LogViewer, MarkdownView, QrCode), form controls (Cascader, TreeSelect, TransferList, MentionInput, RichTextEditor, ToggleGroup, RadioCard, CheckboxCard, CurrencyInput, MaskedInput, PhoneInput, RangeSlider, DateTimePicker, MonthPicker, YearPicker, TimezoneSelect, and more), overlays (BottomSheet, ActionSheet, Lightbox, ImageViewer, SearchOverlay, NotificationCenter, FloatingPanel, PromptDialog, FullscreenDialog, CookieConsent), navigation (Sidebar, Dock, MegaMenu, SubNav, AnchorNav, BottomNav, TableOfContents, FloatingToolbar, SkipLink), layout primitives (Box, Flex, Container, Section, Center, Masonry, Columns, StickyHeader, AppShell, ScrollShadow), surfaces (Panel, ExpandableCard, GlassPanel, Callout), feedback (StatusDot, PulseDot, ErrorBoundary, NetworkStatus, OfflineBanner, BlockingOverlay, SaveStatus, UploadProgress, LoadingBar), actions (ActionBar, BulkActionBar, FloatingActionButton, SpeedDial, ShareButton), and utilities (Portal, FocusTrap, Collapse, Presence, Reveal, TruncatedText, HighlightText, InfiniteScroll, VirtualList, LazyImage, CountdownTimer, Marquee, TimeAgo, NumberTicker). Every module ships TypeScript declarations, keyboard support, visible focus states, unit tests, and central axe coverage; the docs site documents all 200 modules with anatomy, do/don't guidance, accessibility notes, and at least two live examples each.

## 0.4.1

### Patch Changes

- Add `SideRail`: a floating glass rail that collapses to an icon strip and expands to a full labeled navigation on hover or focus. It composes the `VerticalNav` compound parts over a translucent, blurred, fully rounded surface with a floating shadow, and positions itself wherever the consumer places it via `className`.
- Normalize source formatting in Calendar, Carousel, CodeBlock, DatePicker, DateRangePicker, MultiSelect, NumberInput, and ScrollArea (plus their tests) to the house style. No behavior changes.

## 0.4.0

### Minor Changes

- bfe6829: Add the generated Authentik theme adapter (WP2).

  - New `@kryv/teal/authentik.css` export, generated from the canonical token source by `npm run generate:authentik`. Never edit the generated file.
  - Maps Teal semantic tokens onto supported Authentik (`--ak-*`) and PatternFly 4/5 global variables only — color, typography, radii, elevation, focus, light and `html[data-theme="dark"]` dark, and reduced motion. No private shadow-DOM selectors.
  - Pinned to Authentik 2026.5 in `packages/teal/authentik-source.mjs`; the Foundations docs page records the brand asset contract and the upgrade procedure (regenerate, then verify the reference flow screenshots).
  - `check:generated` now covers the adapter, and the packed consumer verifies the new export.

- 5769d41: Add 15 more components: DatePicker, NumberInput, PasswordInput, MultiSelect, FileUpload, DataTable, TreeView, Command, Toggle, Toolbar, SplitButton, AvatarGroup, Timeline, ProgressCircle, and CodeBlock.

  - Forms: `DatePicker` (keyboard-navigable calendar popover with min/max bounds), `NumberInput` (steppers with clamping), `PasswordInput` (visibility toggle), `MultiSelect` (filterable multi-value picker with removable pills), and `FileUpload` (dropzone with removable file list).
  - Data: `DataTable` (sortable headers with aria-sort plus row selection with indeterminate bulk state), `TreeView` (hierarchical disclosure with full arrow-key navigation), and `AvatarGroup` (overlapping stack with +N overflow).
  - Overlays: `Command` (command palette dialog with grouped, filterable actions that resets on every open).
  - Actions: `Toggle` (pressed-state button), `Toolbar` with `ToolbarGroup` and `ToolbarSeparator`, and `SplitButton` (default action plus related menu).
  - Display: `Timeline` (tone-dotted activity feed), `ProgressCircle` (determinate and indeterminate radial progress), and `CodeBlock` (language label, optional line numbers, copy-to-clipboard).

- dede4c3: Add 15 components: RadioGroup, Slider, SearchInput, Combobox, Chip, ButtonGroup, Drawer, HoverCard, ScrollArea, SegmentedControl, Link, Kbd, DescriptionList, Steps, and Banner.

  - Forms: `RadioGroup` (roving-focus single choice), `Slider` (range scrubber with optional live value), `SearchInput` (leading icon, clear action, loading state), `Combobox` (filterable picker with full keyboard support), and `Chip` (removable filter token) — all wired into the shared form-semantics seam with hairline default borders.
  - Overlays: `Drawer` (slide-over panel on the dialog focus model, left or right edge, with slide-in motion), `HoverCard` (rich hover/focus preview), and `ScrollArea` (theme-consistent scrollbars).
  - Actions: `SegmentedControl` (mutually exclusive options with the same sliding-pill indicator as Tabs), `ButtonGroup` (attached action cluster), and `Link` (inline/standalone variants with external indicator).
  - Display: `DescriptionList` (semantic dl for detail pages), `Steps` (numbered flow indicator with aria-current), `Banner` (page-level notice with role="status"/"alert"), and `Kbd` (keyboard shortcut keycap).

- 405ebb6: Add 30 new components across feedback, forms, overlays, navigation, data display, layout, and utilities:

  - Feedback: Meter, Rating, Announcer
  - Forms: PinInput, TagsInput, InputGroup, Editable, TimePicker, DateRangePicker, ColorPicker
  - Overlays: AlertDialog, Popconfirm, ContextMenu, Tour
  - Navigation: Menubar, NavigationMenu, BackTop
  - Data display: Stat, List, Sparkline, Calendar, Result
  - Layout: Stack, Grid, Resizable, AspectRatio
  - Utilities: VisuallyHidden, CopyButton, ThemeToggle, Carousel

- 39a413b: Add ecosystem feedback modules for Kryv Home (WP1).

  - `NotificationItem`: sanitized inbox row with severity indicator, source application label, timestamp, read-state emphasis with an announced unread marker, deep link, and mute/archive controls that touch delivery state only.
  - `HealthIndicator`: explicit ecosystem health badge covering healthy, degraded, down, stale, unknown, and checking — health is never inferred from missing evidence.
  - `StepUpNotice`: inline warning built on `Alert` that explains a required fresh verification and hosts a caller-supplied action; it never starts verification itself.

  All three ship with unit and axe coverage and documented module pages.

- e0b6393: Add ecosystem navigation modules for Kryv Home (WP1).

  - `AppSwitcher`: entitlement-filtered application switcher with an explicit Home destination, anchor items with optional `current` marking, and keyboard navigation inherited from Radix. The caller filters applications first; the switcher renders only what it is given.
  - `AccountMenu`: household account menu with avatar trigger, identity header, product-supplied items, and distinct app-session and SSO sign-out actions so people can tell which session ends.

  Both ship with unit and axe coverage and documented module pages.

- a57969c: Add ecosystem surface modules for Kryv Home (WP1).

  - `LauncherCard`: interactive application destination card built on the polymorphic `Card`, with icon, description, caller-supplied status content, and an honest unavailable state that leaves the focus order and blocks navigation.
  - `PermissionMatrix`: people-by-applications access matrix built on `Table`, with caller-rendered cells, explicit em-dash no-access cells, and a screen-reader header for the row-label column. Permission policy stays with the caller.

  Both ship with unit and axe coverage and documented module pages.

- 8b8738b: Add NavRail and refine the shared visual language:

  - New `NavRail`/`NavRailItem`: a fully rounded floating icon rail with tooltips, active tint, and optional badge dots.
  - Standardized radius scale: all controls and boxes use the 0.75rem control radius (buttons and button groups lose their pill shape), nested items use concentric 0.5rem, pill is reserved for icon-only controls, tags, and avatars.
  - Icon-only controls are circular: IconButton (including Dialog/Drawer close, Calendar and Carousel arrows, BackTop, dismiss buttons), CopyButton, ThemeToggle, Rating stars, NumberInput steppers, and Pagination page numbers; tooltips are pill-shaped.
  - Flush focus ring: the highlight now sits directly on the control border with no offset gap.
  - Alert and Banner use opaque tinted surfaces; Banner drops its thick left accent border.
  - InputGroup highlights as one control on focus instead of only the editable section.
  - Combobox no longer dismisses itself when opened by mouse click, and focuses with its current text selected.
  - Drawer floats inset from the viewport edge with fully rounded corners.
  - Page no longer shifts when Dialog/Drawer/AlertDialog lock scroll (`scrollbar-gutter: stable`).
  - ProgressCircle indeterminate state spins smoothly without snapping back.
  - AppSwitcher plays its open animation; ScrollArea constrains its viewport correctly and supports horizontal scrolling.
  - VerticalNav items use a full-row rounded active/hover treatment instead of a separate icon chip.
  - Nested items inside padded containers now use a true concentric radius (`--teal-radius-nested`), and the light page background is pure white instead of mint.
  - Docs interface tables are generated for every module: the API generator now scans all component sources instead of a hardcoded list, and the registry validator fails if any module's `apiNames` lack a generated entry.

- 89017a8: Refine the visual tokens and fix two dark-mode/contrast issues.

  - Tighter radius ramp: `--teal-radius-control` 1rem → 0.5rem, `--teal-radius-surface` 1.25rem → 0.75rem for a crisper, more deliberate look.
  - Calmer elevation: softer `--teal-shadow-raised` and `--teal-shadow-overlay` with less spread and lower opacity.
  - Dark mode no longer drops `--teal-color-surface-container-lowest` to pure black; it now sits on the surface ramp (rgb(7 31 32)) so cards and panels stay layered against the background.
  - `Switch` unchecked state is no longer a white thumb on a white track: in light mode the thumb is solid teal on a white track with a hairline border; in dark mode the thumb stays white on a teal-tinted track.
  - Motion on every state change, all honoring `prefers-reduced-motion`: checkbox marks pop in, the switch thumb settles with a pulse, tab panels fade in on switch, popovers/menus/tooltips/select dropdowns get a fade-and-rise entrance, toasts slide in and fade out, and accordion sections animate their height.
  - `Tabs` now slides a single measured pill behind the active trigger instead of swapping backgrounds per tab.
  - Form controls (`Input`, `TextArea`, `Select`, `Checkbox`, `Switch`) default to hairline (`--teal-border-subtle`) borders that strengthen on hover/focus.

### Patch Changes

- 3498166: Improve accessibility hardening across shared controls:

  - Expand carousel dots, multi-select remove actions, and number steppers to 24px touch targets while preserving their visual scale.
  - Make scrollable regions and code blocks keyboard focusable.
  - Preserve readable selected-date contrast in calendar variants.

## 0.3.1

### Patch Changes

- b155c34: Harden visual cohesion and consumer isolation across the existing catalog.

  - Replace legacy channel-only `--color-*` variables with complete, namespaced `--teal-color-*` CSS color values. This is an intentional breaking token migration in a patch release.
  - Namespace public Tailwind utilities as `*-teal-*` and isolate compiled component utilities behind `teal-u-` so consumer themes can safely define generic names such as `primary`.
  - Improve light and dark contrast, focus visibility, forced-colors support, required Select semantics, disabled Card links, Avatar source retries, and dynamic Table overflow handling.
  - Preserve public React component exports, prop types, and control dimensions.

## 0.3.0

### Minor Changes

- f0d8777: Improve and unify the existing component API ahead of expanding the catalog.

  Breaking changes:

  - Renamed `tone` to `variant` on `Badge`, `toast()` input, and `MenuItem`. `MenuItem`'s default variant is now `'neutral'` (was `'default'`). The `ToastTone` type is now `ToastVariant`.
  - Removed the single-value `variant` prop from `TopBar` and `VerticalNav`; `topBarVariants`/`verticalNavVariants` remain but no longer take a `variant` option.

  Fixes and additions:

  - `Table`: the loading state no longer sets `aria-label` on rows (a name-prohibited role). The scroll region is marked `aria-busy` and announces `loadingLabel` through a live status element. `Table` now forwards its ref to the scroll region.
  - `Card`: `disabled` now works as documented — applies `aria-disabled`, disabled styling, and blocks interaction; native `disabled`/`type` are set when the card renders a `button`.
  - `Field`, `Pagination`, `Tabs`, and `Toaster` now forward refs to their root elements.
  - Exported `useFieldControl` and `mergeDescriptionIds` from the package entry point.
  - `IconButton` supports `loading`: a spinner replaces the icon and the button is disabled with `aria-busy`.
  - `Select` now accepts the full Radix Select root prop surface (including `open`, `defaultOpen`, `onOpenChange`, `dir`, `autoComplete`).
  - `EmptyState` hides caller-supplied icons from assistive technology.
  - Replaced deprecated `React.ElementRef` types with `React.ComponentRef`.

- f0d8777: Hardening pass on the existing catalog: composition and accessibility improvements.

  - `PageHeader`, `CardTitle`, and `EmptyState` accept `titleAs` (`'h1'`–`'h6'`) so heading levels can follow the page outline; defaults unchanged (`h1`/`h2`/`h3`).
  - New `TooltipProvider` export: mount it once near the app root so tooltips share open-delay grouping (moving between triggers skips the delay). `Tooltip.delayDuration` is now an optional per-instance override; standalone tooltips keep their previous 300ms default.
  - `Checkbox` and `Switch` no longer render a second `<label>` when nested in a `Field` — the Field's label is the single label. Their `label` prop is now optional and only needed outside a Field.
  - `Menu` accepts `modal` to trap focus and block outside interaction while open (defaults to `false`, unchanged behavior).
  - `Table` only adds its scroll region to the tab order when the content actually overflows horizontally.

- 22b632d: Expand the catalog with four new components.

  - `Alert`: inline feedback banner with the shared `variant` vocabulary (neutral/info/success/warning/danger), optional `title`, `icon` override, and `onDismiss`. Assertive `role="alert"` for danger, `role="status"` otherwise.
  - `Avatar`: image with initials fallback (also on load error) and a generic icon fallback; `size` scale, alt defaults to `name`, decorative when unnamed.
  - `Breadcrumb`: hierarchy navigation with `aria-current="page"` on the last item, router-link support via `as`, and middle-item collapse into an overflow menu beyond `collapseAfter`.
  - `Accordion`: single- or multi-open collapsible sections built on a new `@radix-ui/react-accordion` dependency, with mode-aware `value`/`defaultValue`/`onValueChange` typing.

  All four forward refs, ship with unit and axe coverage, and are documented with new module pages.

### Patch Changes

- 5b8ae41: Fix `VerticalNavItem` rendering an empty icon column for items without an `icon` (labels were pushed right and rows showed a blank circle). The label row is now a flex container, so trailing content such as `ml-auto` indicators aligns at the end of the row.
- 08cacca: Add jest-axe accessibility testing infrastructure and comprehensive a11y test suite

  - Add jest-axe dependency for automated accessibility checks
  - Configure toHaveNoViolations matcher in vitest setup
  - Add 18 axe tests covering all components (actions, forms, display, data, navigation, overlays, feedback)

## 0.2.1

### Patch Changes

- 145e32f: Harden the published package with cross-platform builds, shared form semantics, polymorphic navigation typing, generated token outputs, packed artifact verification, and required accessible names for Popover dialog surfaces.
