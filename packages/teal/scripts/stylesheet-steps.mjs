import { cascadeLayer } from './cascade-layer.mjs'
import { variableFallbacks } from './variable-fallbacks.mjs'

/**
 * What runs over Tailwind's output, in order. The build and the test that builds the stylesheet again
 * both use this list, so they cannot drift apart. The layer goes last: it sorts what is there.
 */
export const lastSteps = [variableFallbacks, cascadeLayer]
