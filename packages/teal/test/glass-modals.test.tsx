import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { ActionSheet } from '../src/ActionSheet'
import { AlertDialog } from '../src/AlertDialog'
import { Button } from '../src/Button'
import { Command } from '../src/Command'
import { CookieConsent } from '../src/CookieConsent'
import { Dialog } from '../src/Dialog'
import { ImageViewer } from '../src/ImageViewer'
import { Lightbox } from '../src/Lightbox'
import { PromptDialog } from '../src/PromptDialog'
import { BlockingOverlay } from '../src/BlockingOverlay'
import { modalClasses, scrimClasses } from '../src/layer-classes'

const image = { src: '/a.png', alt: 'Harbour', caption: 'The harbour at dawn' }
const modals: [string, ReactElement][] = [
  ['Dialog', <Dialog open title="Rule">Body</Dialog>],
  ['Command', <Command open groups={[]} />],
  ['AlertDialog', <AlertDialog open title="Delete?" trigger={<Button>Open</Button>} />],
  ['PromptDialog', <PromptDialog open title="Rename" label="Name" />],
]

describe('modal layers (ADR-0015)', () => {
  it.each([...modals, ['ActionSheet', <ActionSheet open actions={[]} />] as [string, ReactElement]])('%s sits over the one shared scrim', (_name, element) => {
    render(element)
    expect(document.querySelector('.teal-dialog-overlay')).toHaveClass(...scrimClasses.split(' '))
  })

  it.each(modals)('%s is the shared modal glass', (_name, element) => {
    render(element)
    expect(document.querySelector('.teal-dialog-content')).toHaveClass(...modalClasses.split(' '))
  })

  it('ActionSheet is two glass groups: the actions, and cancel on its own', () => {
    render(<ActionSheet open title="Photo" actions={[{ label: 'Share' }, { label: 'Delete', destructive: true }]} />)
    const layers = Array.from(document.querySelectorAll('.teal-glass-modal'))
    expect(layers).toHaveLength(2)
    expect(layers[0]).toHaveTextContent('Share')
    expect(layers[1]).toBe(screen.getByRole('button', { name: 'Cancel' }))
  })

  it('CookieConsent and BlockingOverlay are glass over the page they cover', () => {
    render(<CookieConsent message="We use cookies." />)
    render(<BlockingOverlay visible label="Saving">Body</BlockingOverlay>)
    expect(document.querySelectorAll('.teal-glass.teal-glass-thick')).toHaveLength(2)
    expect(screen.getByRole('status')).toHaveClass('teal-glass')
  })

  it('Lightbox dims more than a dialog, and puts its text on the tooltip material', () => {
    render(<Lightbox open images={[image, { ...image, src: '/b.png' }]} />)
    expect(document.querySelector('.teal-dialog-overlay')).toHaveClass('[--teal-scrim:var(--teal-scrim-media)]')
    for (const text of ['The harbour at dawn', '1 of 2']) expect(screen.getByText(text)).toHaveClass('teal-glass-inverse')
  })

  it('ImageViewer sits in the page, so it is solid', () => {
    const { container } = render(<ImageViewer src="/a.png" alt="Harbour" />)
    expect(container.querySelector('.teal-glass')).toBeNull()
  })
})
