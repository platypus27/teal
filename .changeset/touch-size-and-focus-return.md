---
"@kryv/teal": minor
---

Add touch-size and focus-return options for Button, Dialog and AlertDialog. `Button` and `IconButton` accept `size="touch"` (a 44px minimum target). `Dialog` accepts `closeSize` for its close button and `restoreFocus` (default `true`) to return focus to the element that opened it, so a state-driven dialog without a trigger no longer drops focus to the page. `AlertDialog` accepts `buttonSize` for its default actions, `restoreFocusRef` for where focus goes when its trigger has been removed, and `onCloseAutoFocus`. `Dialog`'s `restoreFocusRef` is now skipped when its element has left the document, falling back to the opener.
