import { Component, useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { fixtureNames, fixtures, noClassProp, notRendered, openers } from '../fixtures/cascade-fixtures.jsx'

/**
 * One Teal export at a time, rendered the way an app would use it, with an app class on every
 * place that takes one. The browser test tests/app-class-wins.spec.js reads the result.
 * Pick one with ?c=Button. All data is made up.
 *
 * `cls(slot)` returns the marker and probe classes an app would pass, and records the slot.
 */
class Boundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) return <pre data-fixture-error>{String(this.state.error.stack ?? this.state.error)}</pre>
    return this.props.children
  }
}

export function CascadeFixturesPage() {
  const [params] = useSearchParams()
  const name = params.get('c') ?? ''
  const slots = new Set()
  const cls = (slot = 'className') => {
    slots.add(slot)
    return `tc-mark tc-p0 tc-slot-${slot}`
  }
  const fixture = fixtures[name] ?? noClassProp[name]?.render
  const status = fixtures[name] ? 'fixture' : noClassProp[name] ? 'no-class-prop' : name in notRendered ? 'not-rendered' : 'missing'

  useEffect(() => {
    Object.assign(window, {
      __cascade: {
        ready: true,
        name,
        status,
        names: fixtureNames,
        noClassProp: Object.fromEntries(Object.entries(noClassProp).map(([key, value]) => [key, value.reason])),
        notRendered,
        opener: openers[name] ?? null,
        slots: [...slots],
      },
    })
  })

  if (!fixture) return <p data-fixture-missing>{name ? `No fixture for ${name}` : 'Pass ?c=<export name>'}</p>
  return (
    <main style={{ padding: 24, minHeight: '100vh' }}>
      <Boundary key={name}>{fixture(cls)}</Boundary>
    </main>
  )
}
