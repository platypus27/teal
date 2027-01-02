import { controls } from './controls.jsx'
import { data } from './data.jsx'
import { misc } from './misc.jsx'
import { navigation } from './navigation.jsx'
import { openers as overlayOpeners, overlays } from './overlays.jsx'
import { noClassProp, notRendered } from './without-class.jsx'

/**
 * One fixture for every component Teal exports. tests/app-class-wins.spec.js fails for an export
 * that has no fixture here and no entry in `notRendered`, so a new component cannot skip the proof
 * that an app class on it wins.
 *
 * A fixture is a function of `cls`. Call `cls()` for the `className` prop and `cls('slotName')` for
 * any other prop that takes a class (highlightClassName, cellClassName). Put the result on the prop
 * and render the component the way an app would, in every variant and state Teal styles.
 */
export const fixtures = {
  ...controls,
  ...data,
  ...misc,
  ...navigation,
  ...overlays,
}

/** Where to press to open a layer whose trigger is the component's own. */
export const openers = { ...overlayOpeners }

export { noClassProp, notRendered }

export const fixtureNames = Object.keys(fixtures)
