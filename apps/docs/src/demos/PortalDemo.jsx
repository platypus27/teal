import { useState } from 'react'
import { Button, Portal } from '@kryv/teal'

export function PortalDemo({ exampleIndex = 0 }) {
  const [show, setShow] = useState(false)
  const [target, setTarget] = useState(null)

  if (exampleIndex === 1) {
    return (
      <div className="flex flex-col items-start gap-4">
        <Button onClick={() => setShow((value) => !value)}>{show ? 'Remove banner' : 'Add banner'}</Button>
        <div ref={setTarget} className="w-full rounded-xl border border-dashed border-teal-outline-variant p-4 text-sm text-teal-on-surface-variant">
          Portal target container
          {show && target ? (
            <Portal container={target}>
              <p className="mt-2 rounded-lg bg-teal-primary-container p-3 text-sm font-medium text-teal-on-primary-container">Rendered inside the dashed box through a portal.</p>
            </Portal>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-4">
      <Button onClick={() => setShow((value) => !value)}>{show ? 'Dismiss notice' : 'Show notice'}</Button>
      {show ? (
        <Portal>
          <div className="fixed bottom-4 right-4 rounded-xl bg-teal-inverse-surface px-4 py-3 text-sm font-medium text-teal-inverse-on-surface shadow-lg">
            Fixed notice portalled to document.body
          </div>
        </Portal>
      ) : null}
    </div>
  )
}
