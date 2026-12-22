---
"@kryv/teal": patch
---

Clean glass, centred controls and solid bars.

- The buttons inside `Input` sit in the middle of the field again. They were 16px low with reduced motion, and in any app without its own Tailwind. The same fix centres dialogs, `Combobox` and `DatePicker` icons and the arrows of `Carousel` and `Lightbox` there. If your app has its own `transform` on `.teal-dialog-content`, you can remove it.
- Menus, popovers and dialogs blur what is behind them much more, so a button or table row no longer shows as a smudge under the text. Panels, toolbars and tooltips stay as they were. The new token is `--teal-glass-blur-wide`. If you override `--teal-glass-blur` for these layers, set the new token too.
- `TopBar` with `sticky={false}` and a `Sidebar` without `floating` are solid. Inside a glass header or panel they have no fill, so the glass shows.
- `SubNav`, `NumberInput`, `SettingsShell` and `EcosystemShell` no longer draw thick borders on other sides in an app without a CSS reset.
