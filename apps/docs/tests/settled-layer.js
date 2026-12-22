import { expect } from '@playwright/test'

/**
 * Wait until an open layer looks the way it will stay, so its colours can be
 * measured: Radix has placed it, and its enter animations have left the page.
 *
 * An animation that reports `finished` is not enough. WebKit moves the clock of
 * an animation on between frames, but gives the element its end style only when
 * it paints the next one. On a busy host that can take seconds, and until then
 * the layer is still half faded. Once that frame is drawn, the animation is no
 * longer listed. An animation that keeps its end style (fill forwards) stays
 * listed, so do not use this for a layer that is closing.
 */
export async function expectLayerSettled(layer) {
  await expect(layer).toBeVisible()
  await expect.poll(() => layer.evaluate((node) => {
    const wrapper = node.closest('[data-radix-popper-content-wrapper]')
    const content = node === wrapper ? node.firstElementChild : node
    // Radix parks a layer above the window, with animations off, until it knows its place.
    const placed = !wrapper || (!wrapper.style.transform.includes('-200%') && content.style.animationName !== 'none')
    const entering = content.getAnimations({ subtree: true })
      .filter((animation) => animation.effect.getComputedTiming().iterations !== Infinity)
      .map((animation) => `${animation.animationName ?? animation.transitionProperty} ${animation.playState}`)
    return { placed, entering, opacity: getComputedStyle(content).opacity }
  }), 'the layer is placed and has finished its enter animation').toEqual({ placed: true, entering: [], opacity: '1' })
}
