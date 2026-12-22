import { Bold, Italic, Link, List, ListOrdered, Underline } from 'lucide-react'
import { FloatingToolbar, IconButton } from '@kryv/teal'

export function FloatingToolbarDemo({ exampleIndex = 0 }) {
  if (exampleIndex === 1) {
    return (
      <div className="relative flex h-32 w-full items-center justify-center rounded-xl border border-teal-outline-variant/30">
        <p className="text-sm">
          Select this <mark className="rounded bg-teal-primary/20 px-1">quoted phrase</mark> to format it.
        </p>
        <FloatingToolbar aria-label="List formatting" className="left-1/2 top-3 -translate-x-1/2">
          <IconButton size="sm" label="Bulleted list">
            <List aria-hidden="true" />
          </IconButton>
          <IconButton size="sm" label="Numbered list">
            <ListOrdered aria-hidden="true" />
          </IconButton>
          <IconButton size="sm" label="Insert link">
            <Link aria-hidden="true" />
          </IconButton>
        </FloatingToolbar>
      </div>
    )
  }

  return (
    <div className="relative flex h-32 w-full items-center justify-center rounded-xl border border-teal-outline-variant/30">
      <p className="text-sm">
        Select this <mark className="rounded bg-teal-primary/20 px-1">highlighted text</mark> to format it.
      </p>
      <FloatingToolbar className="left-1/2 top-3 -translate-x-1/2">
        <IconButton size="sm" label="Bold">
          <Bold aria-hidden="true" />
        </IconButton>
        <IconButton size="sm" label="Italic">
          <Italic aria-hidden="true" />
        </IconButton>
        <IconButton size="sm" label="Underline">
          <Underline aria-hidden="true" />
        </IconButton>
      </FloatingToolbar>
    </div>
  )
}
