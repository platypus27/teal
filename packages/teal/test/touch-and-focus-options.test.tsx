import { useState } from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { AlertDialog } from '../src/AlertDialog'
import { Button, IconButton } from '../src/Button'
import { Dialog } from '../src/Dialog'

// jsdom does not load the generated utility stylesheet, so computed sizes are
// measured in the docs browser suite (apps/docs/tests/touch-and-focus.spec.js).
// Here the contract is the utility classes each size emits: 2.75rem = 44px.
describe('touch size', () => {
  it('Button size="touch" is at least 44px tall and wide', () => {
    render(<Button size="touch">Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button.className).toContain('teal-u-h-11')
    expect(button.className).toContain('teal-u-min-w-11')
    expect(button.className).not.toContain('teal-u-h-10')
  })

  it('IconButton size="touch" is a 44px square with the md icon', () => {
    render(<IconButton label="Close" size="touch">x</IconButton>)
    const button = screen.getByRole('button', { name: 'Close' })
    expect(button.className).toContain('teal-u-size-11')
    expect(button.className).toContain('teal-u-size-[var(--teal-icon-md)]')
  })

  it('keeps existing sizes unchanged', () => {
    render(<><Button size="sm">a</Button><Button>b</Button><Button size="lg">c</Button></>)
    expect(screen.getByRole('button', { name: 'a' }).className).toContain('teal-u-h-8')
    expect(screen.getByRole('button', { name: 'b' }).className).toContain('teal-u-h-10')
    expect(screen.getByRole('button', { name: 'c' }).className).toContain('teal-u-h-12')
  })
})

describe('Dialog closeSize', () => {
  it('keeps the compact close button by default', () => {
    render(<Dialog open title="T">x</Dialog>)
    expect(screen.getByRole('button', { name: 'Close' }).className).toContain('teal-u-size-8')
  })

  it('lifts the close button to the touch size', () => {
    render(<Dialog open title="T" closeSize="touch">x</Dialog>)
    const close = screen.getByRole('button', { name: 'Close' })
    expect(close.className).toContain('teal-u-size-11')
    expect(close.className).not.toContain('teal-u-size-8')
  })

  it.each(['fullscreen', 'left', 'right', 'bottom'] as const)('applies to placement %s', (placement) => {
    render(<Dialog open title="T" placement={placement} closeSize="touch">x</Dialog>)
    expect(screen.getByRole('button', { name: 'Close' }).className).toContain('teal-u-size-11')
  })

  it('keeps the fullscreen default size when unset', () => {
    render(<Dialog open title="T" placement="fullscreen">x</Dialog>)
    expect(screen.getByRole('button', { name: 'Close' }).className).toContain('teal-u-size-10')
  })

  it('has no axe violations with the touch close button', async () => {
    const { baseElement } = render(<Dialog open title="Share" description="Pick people" closeSize="touch">x</Dialog>)
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})

describe('AlertDialog buttonSize', () => {
  it('uses the default size when unset', async () => {
    render(<AlertDialog defaultOpen trigger={<button type="button">Open</button>} title="Sure?" />)
    expect((await screen.findByRole('button', { name: 'Cancel' })).className).toContain('teal-u-h-10')
  })

  it('applies the size to both default buttons', async () => {
    render(<AlertDialog defaultOpen buttonSize="touch" trigger={<button type="button">Open</button>} title="Sure?" />)
    for (const name of ['Cancel', 'Confirm']) {
      const button = await screen.findByRole('button', { name })
      expect(button.className).toContain('teal-u-h-11')
      expect(button.className).toContain('teal-u-min-w-11')
    }
  })

  it('has no axe violations', async () => {
    const { baseElement } = render(
      <AlertDialog defaultOpen buttonSize="touch" trigger={<button type="button">Open</button>} title="Sure?" description="It cannot be undone." />,
    )
    await screen.findByRole('alertdialog')
    expect(await axe(baseElement)).toHaveNoViolations()
  })
})

function StateDialog({ props = {}, removeOpener = false }: { props?: Partial<React.ComponentProps<typeof Dialog>>; removeOpener?: boolean }) {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(true)
  return (
    <>
      <button type="button" data-testid="outside" />
      {mounted ? (
        <button type="button" onClick={() => { setOpen(true); if (removeOpener) setMounted(false) }}>Open</button>
      ) : null}
      <Dialog open={open} onOpenChange={setOpen} title="Share" {...props}>
        body
      </Dialog>
    </>
  )
}

describe('Dialog focus return', () => {
  it('returns focus to the element that opened a state-driven dialog, by keyboard', async () => {
    const user = userEvent.setup()
    render(<StateDialog />)
    await user.tab() // outside
    await user.tab() // Open
    await user.keyboard('{Enter}')
    await screen.findByRole("dialog")
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus())
  })

  it('returns focus to the opener after the close button too', async () => {
    const user = userEvent.setup()
    render(<StateDialog />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.click(await screen.findByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus())
  })

  it('restoreFocus={false} leaves focus where Radix puts it', async () => {
    const user = userEvent.setup()
    render(<StateDialog props={{ restoreFocus: false }} />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Open' })).not.toHaveFocus()
  })

  it('restoreFocusRef wins over the opener', async () => {
    const user = userEvent.setup()
    function Host() {
      const [open, setOpen] = useState(false)
      const [target, setTarget] = useState<HTMLButtonElement | null>(null)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Open</button>
          <button type="button" ref={setTarget}>Elsewhere</button>
          <Dialog open={open} onOpenChange={setOpen} title="T" restoreFocusRef={{ current: target }}>x</Dialog>
        </>
      )
    }
    render(<Host />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Elsewhere' })).toHaveFocus())
  })

  it('falls back to the opener when restoreFocusRef is disconnected', async () => {
    const user = userEvent.setup()
    const detached = document.createElement('button')
    render(<StateDialog props={{ restoreFocusRef: { current: detached } }} />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus())
  })

  it('does not throw or steal focus when the opener is gone', async () => {
    const user = userEvent.setup()
    render(<StateDialog removeOpener />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.queryByRole('button', { name: 'Open' })).not.toBeInTheDocument()
    expect(document.activeElement).toBe(document.body)
  })

  it('onCloseAutoFocus preventDefault skips every restore', async () => {
    const user = userEvent.setup()
    render(<StateDialog props={{ onCloseAutoFocus: (event) => event.preventDefault() }} />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Open' })).not.toHaveFocus()
  })

  it('restores to the opener for a dialog mounted already open', async () => {
    const user = userEvent.setup()
    function Host() {
      const [shown, setShown] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setShown(true)}>Photo</button>
          {shown ? <Dialog open onOpenChange={(o) => { if (!o) setShown(false) }} title="Viewer">x</Dialog> : null}
        </>
      )
    }
    render(<Host />)
    await user.click(screen.getByRole('button', { name: 'Photo' }))
    await screen.findByRole('dialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Photo' })).toHaveFocus())
  })
})

describe('AlertDialog focus return', () => {
  it('returns focus to the trigger by default', async () => {
    const user = userEvent.setup()
    render(<AlertDialog trigger={<button type="button">Revoke</button>} title="Revoke?" />)
    await user.click(screen.getByRole('button', { name: 'Revoke' }))
    await user.click(await screen.findByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Revoke' })).toHaveFocus())
  })

  it('moves focus to restoreFocusRef when confirming removes the trigger', async () => {
    const user = userEvent.setup()
    function Row() {
      const [shares, setShares] = useState(['ana', 'bo'])
      const [target, setTarget] = useState<HTMLHeadingElement | null>(null)
      return (
        <>
          <h2 tabIndex={-1} ref={setTarget}>Current shares</h2>
          {shares.map((name) => (
            <AlertDialog
              key={name}
              trigger={<button type="button">Revoke {name}</button>}
              title={`Revoke ${name}?`}
              confirmText="Revoke access"
              restoreFocusRef={{ current: target }}
              onConfirm={() => setShares((s) => s.filter((n) => n !== name))}
            />
          ))}
        </>
      )
    }
    render(<Row />)
    await user.click(screen.getByRole('button', { name: 'Revoke ana' }))
    await user.click(await screen.findByRole('button', { name: 'Revoke access' }))
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Revoke ana' })).not.toBeInTheDocument())
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Current shares' })).toHaveFocus())
  })

  it('keeps the trigger as the target while it is still in the document', async () => {
    const user = userEvent.setup()
    render(
      <>
        <button type="button">Elsewhere</button>
        <AlertDialog
          trigger={<button type="button">Revoke</button>}
          title="Revoke?"
          restoreFocusRef={{ current: document.body.firstElementChild as HTMLElement }}
        />
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Revoke' }))
    await user.click(await screen.findByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Revoke' })).toHaveFocus())
  })

  it('calls onCloseAutoFocus and honors preventDefault', async () => {
    const user = userEvent.setup()
    const seen = vi.fn((event: Event) => event.preventDefault())
    render(<AlertDialog trigger={<button type="button">Revoke</button>} title="Revoke?" onCloseAutoFocus={seen} />)
    await user.click(screen.getByRole('button', { name: 'Revoke' }))
    await user.click(await screen.findByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(seen).toHaveBeenCalledTimes(1))
    expect(screen.getByRole('button', { name: 'Revoke' })).not.toHaveFocus()
  })
})

describe('Dialog opener capture edge cases', () => {
  it('tracks the current opener when a child autoFocuses and the dialog reopens from another button', async () => {
    const user = userEvent.setup()
    function Host() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>A</button>
          <button type="button" onClick={() => setOpen(true)}>B</button>
          <Dialog open={open} onOpenChange={setOpen} title="T">
            <input aria-label="Name" autoFocus />
          </Dialog>
        </>
      )
    }
    render(<Host />)
    await user.click(screen.getByRole('button', { name: 'A' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'A' })).toHaveFocus())
    await user.click(screen.getByRole('button', { name: 'B' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.getByRole('button', { name: 'B' })).toHaveFocus())
  })

  it('falls back to the pressed element when the browser did not focus it (Safari, Firefox on macOS)', async () => {
    const user = userEvent.setup()
    function Host() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setOpen(true)}
          >
            Share
          </button>
          <Dialog open={open} onOpenChange={setOpen} title="T">x</Dialog>
        </>
      )
    }
    render(<Host />)
    const opener = screen.getByRole('button', { name: 'Share' })
    await user.click(opener) // mousedown default prevented: the button never takes focus
    expect(opener).not.toHaveFocus()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(opener).toHaveFocus())
  })
})

describe('AlertDialog hidden trigger', () => {
  it('uses restoreFocusRef when the trigger is still mounted but hidden', async () => {
    const user = userEvent.setup()
    function Host() {
      const [hidden, setHidden] = useState(false)
      const [target, setTarget] = useState<HTMLHeadingElement | null>(null)
      return (
        <>
          <h2 tabIndex={-1} ref={setTarget}>Shares</h2>
          <AlertDialog
            trigger={<button type="button" hidden={hidden}>Revoke</button>}
            title="Revoke?"
            restoreFocusRef={{ current: target }}
            onConfirm={() => setHidden(true)}
          />
        </>
      )
    }
    render(<Host />)
    await user.click(screen.getByRole('button', { name: 'Revoke' }))
    await user.click(await screen.findByRole('button', { name: 'Confirm' }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Shares' })).toHaveFocus())
  })
})
