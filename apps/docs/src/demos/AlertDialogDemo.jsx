import { useRef, useState } from 'react'
import { AlertDialog, Button } from '@kryv/teal'

function RevokeShares() {
  const [people, setPeople] = useState(['Ana', 'Bo'])
  const headingRef = useRef(null)
  return (
    <div className="grid gap-3">
      <h4 ref={headingRef} tabIndex={-1} className="text-sm font-bold text-teal-on-surface">
        Current shares
      </h4>
      {people.length === 0 ? <p className="text-sm text-teal-on-surface-variant">Nobody has access.</p> : null}
      <ul className="grid gap-2">
        {people.map((person) => (
          <li key={person} className="flex items-center justify-between gap-3">
            <span className="text-sm text-teal-on-surface">{person}</span>
            <AlertDialog
              trigger={<Button variant="danger" size="touch">Revoke {person}</Button>}
              title={`Revoke ${person}'s access?`}
              description="They will no longer see this album."
              tone="danger"
              confirmText="Revoke access"
              buttonSize="touch"
              restoreFocusRef={headingRef}
              onConfirm={() => setPeople((current) => current.filter((name) => name !== person))}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function AlertDialogDemo({ exampleIndex = 0 }) {
  if (exampleIndex === 3) return <RevokeShares />

  if (exampleIndex === 2) {
    return (
      <AlertDialog
        trigger={<Button variant="secondary">Export analytics</Button>}
        title="Export analytics?"
        description="Choose a format. The export covers every workspace you can access."
        actions={
          <>
            <Button variant="secondary" onClick={() => undefined}>
              Not now
            </Button>
            <Button variant="secondary" onClick={() => undefined}>
              Export CSV
            </Button>
            <Button onClick={() => undefined}>Export PDF</Button>
          </>
        }
      />
    )
  }

  if (exampleIndex === 1) {
    return (
      <AlertDialog
        trigger={<Button variant="secondary">Publish report</Button>}
        title="Publish report?"
        description="The quarterly security report becomes visible to all workspace members."
        confirmText="Publish"
        onConfirm={() => undefined}
      />
    )
  }

  return (
    <AlertDialog
      trigger={<Button variant="danger">Delete project</Button>}
      title="Delete project?"
      description="This removes Orion and its reports permanently. This action cannot be undone."
      tone="danger"
      confirmText="Delete"
      onConfirm={() => undefined}
    />
  )
}
