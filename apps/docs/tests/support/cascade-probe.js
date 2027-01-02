/**
 * The measuring side of tests/app-class-wins.spec.js. `installProbe` runs inside the page.
 * Nothing here knows how Teal is built: it puts an app class that declares known values on an element,
 * lets the browser resolve the cascade, and reads the computed style back. A property that does not
 * come back as declared lost to something, and the browser is the judge of what.
 */

/** Runs in the page. Installs `window.__tc`. */
export function installProbe() {
  // Values that are valid for the property and unlike each other and unlike anything a stylesheet would choose.
  const PAIRS = [
    ['7px', '11px'], ['rgb(1, 2, 3)', 'rgb(4, 5, 6)'], ['0.37', '0.41'], ['7', '11'], ['0.37s', '0.41s'],
    ['13deg', '17deg'], ['333', '444'], ['7%', '11%'],
  ]
  const POOL = ['none', 'flow-root', 'block', 'hidden', 'scroll', 'clip', 'sticky', 'relative', 'absolute', 'fixed', 'static',
    'start', 'end', 'flex-start', 'flex-end', 'space-between', 'space-around', 'space-evenly', 'stretch', 'baseline', 'center', 'left', 'right',
    'justify', 'nowrap', 'wrap', 'pre-line', 'pre-wrap', 'break-spaces', 'help', 'wait', 'crosshair', 'move', 'text', 'pointer', 'not-allowed', 'grab',
    'italic', 'oblique', 'uppercase', 'lowercase', 'capitalize', 'underline', 'line-through', 'overline', 'dashed', 'dotted', 'double', 'solid',
    'row', 'column', 'row-reverse', 'column-reverse', 'collapse', 'separate', 'ellipsis', 'break-word', 'anywhere', 'avoid', 'isolate',
    'border-box', 'content-box', 'square', 'disc', 'decimal', 'repeat', 'no-repeat', 'cover', 'contain', 'fill', 'scale-down', 'proximity',
    'mandatory', 'both', 'manipulation', 'pan-x', 'pan-y', 'vertical', 'horizontal', 'top', 'bottom', 'middle', 'sub', 'super', 'visible',
    'auto', 'normal', 'all', 'ease-in', 'ease-out', 'linear', 'infinite', 'paused', 'running', 'forwards', 'backwards',
    'x', 'y', 'blink', 'smooth', 'instant', 'thin', 'thick', 'bold', 'lighter', 'bolder', 'dark', 'light', 'Arial', 'Georgia', 'probe-anim',
    'probe-prop', 'dense', 'column dense', 'span 2', '1 / 3', 'linear-gradient(rgb(1, 2, 3), rgb(4, 5, 6))', 'url(probe.png)',
    '0 0 0 7px rgb(1, 2, 3)', 'translateX(7px)', 'blur(7px)', 'rect(1px, 2px, 3px, 4px)', 'inset(7px)', '7px 11px 0 0 rgb(7, 8, 9)', 'repeat(3, 7px)',
    'auto 7px', 'rgb(1, 2, 3) 7px', 'underline dotted', 'stroke-box', 'view-box', 'allow-discrete', 'thin solid rgb(1, 2, 3)']
  // Not measurable as a single declared value, or decided by the layout rather than by the cascade.
  const SKIP = new Set(['content', 'animation-timeline', 'transition-behavior', 'font', 'all', 'd'])

  /** Two computed values the browser accepts for `prop`, or null. */
  function pick(scratch, prop) {
    const out = []
    const seen = new Set()
    const tryValue = (value) => {
      scratch.removeAttribute('style')
      scratch.style.setProperty(prop, value)
      if (scratch.style.getPropertyValue(prop) === '') return
      const computed = getComputedStyle(scratch).getPropertyValue(prop)
      if (computed === '' || seen.has(computed)) return
      seen.add(computed)
      out.push(value)
    }
    scratch.removeAttribute('style')
    seen.add(getComputedStyle(scratch).getPropertyValue(prop))
    for (const [a, b] of PAIRS) { tryValue(a); tryValue(b); if (out.length >= 2) break }
    if (out.length < 2) for (const value of POOL) { tryValue(value); if (out.length >= 2) break }
    scratch.removeAttribute('style')
    return out.length >= 2 ? out : null
  }

  const isMeasurable = (name) => !name.startsWith('--') && !name.startsWith('-webkit-') && !name.startsWith('-moz-') && !SKIP.has(name)
    && !/(^|-)(inline|block|start|end)(-|$)/.test(name)

  /** Every longhand a stylesheet on the page declares, or an element carries inline. */
  function declaredLonghands(elements) {
    const names = new Set()
    const walk = (rules) => {
      for (const rule of rules) {
        if (rule.style) for (let i = 0; i < rule.style.length; i++) names.add(rule.style.item(i))
        if (rule.cssRules) walk(rule.cssRules)
      }
    }
    for (const sheet of document.styleSheets) {
      try { walk(sheet.cssRules) } catch { /* a cross-origin sheet cannot be read, and is not an app's class either */ }
    }
    for (const element of elements) for (let i = 0; i < element.style.length; i++) names.add(element.style.item(i))
    return [...names].filter(isMeasurable).sort()
  }

  const tc = {
    table: [],
    elements: [],
    expectation: new Map(),

    /** Tag the elements that carry an app class, and build the declared values to test with. */
    init() {
      document.documentElement.style.display = 'none'
      tc.elements = [...document.querySelectorAll('.tc-mark')]
      tc.elements.forEach((element, index) => element.setAttribute('data-tc', String(index)))
      const scratch = document.createElement('div')
      document.body.appendChild(scratch)
      tc.table = declaredLonghands(tc.elements).flatMap((name) => {
        const values = pick(scratch, name)
        return values ? [{ name, values }] : []
      })
      scratch.remove()
      const sheet = document.createElement('style')
      sheet.id = 'tc-app-sheet'
      sheet.textContent = [0, 1].map((s) => `.tc-p${s}{${tc.table.map((t) => `${t.name}:${t.values[s]}`).join(';')}}`).join('\n')
      tc.sheet = sheet
      document.documentElement.style.display = ''
      return tc.elements.map((element, index) => ({
        index,
        tag: element.localName,
        slot: [...element.classList].find((name) => name.startsWith('tc-slot-'))?.slice(8) ?? 'className',
        label: `${element.localName}${element.getAttribute('role') ? `[role=${element.getAttribute('role')}]` : ''}${element.getAttribute('type') ? `[type=${element.getAttribute('type')}]` : ''}`,
      }))
    },

    /** The app sheet sits after everything else (Home's order) or before everything else. */
    place(order) {
      tc.sheet.remove()
      if (order === 'before') document.head.insertBefore(tc.sheet, document.head.firstChild)
      else document.head.appendChild(tc.sheet)
    },

    /**
     * What the browser gives a bare element of this kind when the app class is the only rule that names it.
     * A declaration the browser refuses even there (a text field clips its overflow whatever a stylesheet
     * says) is not Teal's to win, so it is left out.
     */
    expected(element, s) {
      const key = `${element.namespaceURI}|${element.localName}|${element.getAttribute('type') ?? ''}|${s}`
      let known = tc.expectation.get(key)
      if (!known) {
        const bare = document.createElementNS(element.namespaceURI, element.localName)
        if (element.getAttribute('type')) bare.setAttribute('type', element.getAttribute('type'))
        bare.setAttribute('class', `tc-p${s}`)
        document.body.appendChild(bare)
        const style = getComputedStyle(bare)
        known = {}
        for (const { name } of tc.table) known[name] = style.getPropertyValue(name)
        bare.remove()
        tc.expectation.set(key, known)
      }
      return known
    },

    /** Measure every marked element, with the app class declaring set 0 and then set 1. */
    measure(order) {
      // Placed in the same task as the measurement, so that no frame is drawn with the sentinel values while a test
      // holds the pointer over an element or a key focus on it (an element that is not displayed loses both).
      tc.place(order)
      document.documentElement.style.display = 'none' // computed values, not used ones
      // Whether the state the test asked for is there while it is measured, for a test that really hovers and focuses.
      const held = { hover: tc.elements.some((element) => element.matches(':hover')), focusVisible: tc.elements.some((element) => element.matches(':focus-visible')) }
      const losses = []
      for (const [index, element] of tc.elements.entries()) {
        for (const s of [0, 1]) {
          element.classList.remove('tc-p0', 'tc-p1')
          element.classList.add(`tc-p${s}`)
          for (const animation of element.getAnimations()) animation.cancel()
          const style = getComputedStyle(element)
          const want = tc.expected(element, s)
          const other = tc.expected(element, 1 - s)
          for (const { name } of tc.table) {
            // Only a property the bare element takes both values of can show the app class losing.
            if (want[name] === other[name] || style.getPropertyValue(name) === want[name]) continue
            losses.push({ index, name, got: style.getPropertyValue(name), want: want[name], inline: element.style.getPropertyValue(name) !== '' })
          }
        }
        element.classList.remove('tc-p1')
        element.classList.add('tc-p0')
      }
      document.documentElement.style.display = ''
      tc.sheet.remove()
      return { losses, held }
    },
  }
  window.__tc = tc
}
