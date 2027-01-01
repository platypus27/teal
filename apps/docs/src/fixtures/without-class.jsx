import { useEffect } from 'react'
import { Button, Command, EcosystemBrand, Toaster, Tour, toast } from '@kryv/teal'

/** A class on an export whose props do not list one; the cast is the point. */
const withClass = (c) => /** @type {any} */ ({ className: c() })

function ToasterWithToast(props) {
  useEffect(() => {
    toast({ title: 'Saved', description: 'Your changes are in', variant: 'success', duration: Infinity })
  }, [])
  return <Toaster {...props} />
}

/**
 * Exports that draw something but take no class: an app has no prop to put one on. The test passes a
 * class anyway, through a spread, and fails if it reaches the DOM: the export has a class prop by then,
 * and belongs in the fixtures with the rest.
 * @type {Record<string, { reason: string, render: (cls: (slot?: string) => string) => import('react').ReactNode }>}
 */
export const noClassProp = {
  Command: {
    reason: 'A command palette is one surface that Teal owns; it is restyled through tokens, not a class.',
    render: (c) => (
      <Command
        defaultOpen
        label="Commands"
        groups={[{ label: 'Go to', items: [{ id: 'home', label: 'Home', onSelect: () => {} }, { id: 'photos', label: 'Photos', hint: 'G P', onSelect: () => {} }] }]}
        {...withClass(c)}
      />
    ),
  },
  EcosystemBrand: {
    reason: 'The Kryv mark is artwork that the shell places; it renders a fragment and takes no class.',
    render: (c) => <EcosystemBrand {...withClass(c)} />,
  },
  Tour: {
    reason: 'The tour popover is placed beside its target by Teal, which measures the target; it takes no class.',
    render: (c) => (
      <>
        <Button id="tour-target">Target</Button>
        <Tour open onOpenChange={() => {}} steps={[{ target: '#tour-target', title: 'Step', content: 'Look here' }]} {...withClass(c)} />
      </>
    ),
  },
  Toaster: {
    reason: 'The toast region is fixed to a corner by Teal; a toast is styled through its variant, not a class.',
    render: (c) => <ToasterWithToast {...withClass(c)} />,
  },
}

/**
 * Exports that render no element of their own, so there is nothing to put an app class on.
 * Each needs its reason: the list is read, not skipped.
 * @type {Record<string, string>}
 */
export const notRendered = {
  ErrorBoundary: 'Renders its children, or the fallback an app gives it; no element of its own.',
  Portal: 'Moves its children to another place in the page; no element of its own.',
  ThemeProvider: 'Sets the theme class on the html element and renders its children; no element of its own.',
  TooltipProvider: 'A context provider for tooltips; renders its children and no element of its own.',
}
