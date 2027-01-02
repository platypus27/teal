const outlineOff = (what) => ['outline-style', 'outline-width'].map((property) => ({
  property,
  reason: `Radix sets outline: none inline on ${what}, which takes focus for the arrow keys while its items show the focus`,
}))
const modalClickable = { property: 'pointer-events', reason: 'Radix sets pointer-events: auto inline on an open modal, because the page behind it is switched off and the modal has to stay clickable' }

/**
 * Where an app class cannot win, and why. Every entry is read: the test fails for an inline style
 * that is not listed here, and for an entry here that no longer matches anything.
 *
 * A class in a stylesheet cannot beat a declaration in the element's own `style` attribute, so these
 * are declarations Teal writes into the attribute because the value is not known until run time, or
 * because a library sets it. Everything a component could take from a class takes it from one.
 *
 * `property` is a longhand name or a pattern for it.
 * @type {Record<string, Array<{ property: string | RegExp, reason: string }>>}
 */
export const inlineStyle = {
  // Radix sets outline: none inline on the element that receives focus for the keys, because the items
  // show the focus and the container would draw a ring around the whole list.
  AccountMenu: outlineOff('the menu'),
  AppSwitcher: outlineOff('the menu'),
  Menu: outlineOff('the menu'),
  Menubar: outlineOff('the menubar'),
  RadioGroup: outlineOff('the group'),
  ToggleGroup: outlineOff('the group'),

  // Radix sets pointer-events: auto inline on an open modal, because it turns pointer events off on the
  // page behind it and the dialog has to stay clickable. A class that undid it would make the dialog dead.
  ActionSheet: [modalClickable],
  AlertDialog: [modalClickable],
  Dialog: [modalClickable],
  Lightbox: [modalClickable],
  PromptDialog: [modalClickable],

  // Radix fills the wrapper that holds the ratio with position: absolute and inset 0; that is what keeps the ratio.
  AspectRatio: ['position', 'top', 'right', 'bottom', 'left'].map((property) => ({ property, reason: 'Radix places the content over the box that holds the ratio, with an inline position and inset' })),

  // Radix positions the scroll area's root relative, so that its scrollbars are placed against it.
  ScrollArea: [{ property: 'position', reason: 'Radix sets the root of a scroll area to position: relative inline, so that its scrollbars are placed against it' }],

  // Radix writes the whole hidden-text recipe inline, and an app class that undid it would show the text to everyone.
  VisuallyHidden: [
    'position', 'width', 'height', 'overflow-x', 'overflow-y', 'overflow-wrap',
    'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
    'border-image-source', 'border-image-slice', 'border-image-width', 'border-image-outset',
  ].map((property) => ({ property, reason: 'Radix hides the text with inline declarations on purpose: it stays for screen readers and is not shown' })),
}

/**
 * Where the browser, not Teal, decides: declarations Teal writes as `!important` so that the system
 * colours and the reduced-motion setting stay in charge. They sit outside the layer and are tested
 * in tests/app-class-wins-accessibility.spec.js.
 */
export const accessibility = 'forced-colors and prefers-reduced-motion: see tests/app-class-wins-accessibility.spec.js'
