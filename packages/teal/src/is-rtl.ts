/** Whether an element lies in right-to-left content, from the nearest dir attribute or from CSS. */
export function isRtl(element: Element) {
  return element.closest('[dir]')?.getAttribute('dir') === 'rtl' || getComputedStyle(element).direction === 'rtl'
}
