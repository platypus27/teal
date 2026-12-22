import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActionBar } from '../src/ActionBar'
import { Alert } from '../src/Alert'
import { AppShell, AppShellHeader, AppShellMain } from '../src/AppShell'
import { Button } from '../src/Button'
import { Card } from '../src/Card'
import { Dialog } from '../src/Dialog'
import { Menu } from '../src/Menu'
import { NavRail, NavRailItem } from '../src/NavRail'
import { Select } from '../src/Select'
import { Sidebar, SidebarItem } from '../src/Sidebar'
import { StickyHeader } from '../src/StickyHeader'
import { Table } from '../src/Table'
import { toast, Toaster } from '../src/Toast'
import { TopBar } from '../src/TopBar'

describe('glass is one shared material for layers that float', () => {
  it('covers app chrome that content scrolls under: app bar, shell header, floating sidebar and rails', () => {
    render(
      <AppShell>
        <AppShellHeader data-testid="shell-header" />
        <AppShellMain>
          <TopBar data-testid="top-bar" />
          <Sidebar floating aria-label="Workspace" />
          <NavRail aria-label="Primary" />
        </AppShellMain>
      </AppShell>,
    )

    expect(screen.getByTestId('shell-header')).toHaveClass('teal-glass')
    expect(screen.getByTestId('top-bar')).toHaveClass('teal-glass')
    expect(screen.getByRole('navigation', { name: 'Workspace' })).toHaveClass('teal-glass')
    expect(screen.getByRole('navigation', { name: 'Primary' })).toHaveClass('teal-glass')
  })

  it('leaves bars in the flow of the page solid', () => {
    render(
      <>
        <TopBar sticky={false} data-testid="top-bar" />
        <Sidebar aria-label="Workspace" />
        <ActionBar label="Row actions" />
        <StickyHeader data-testid="header">Members</StickyHeader>
      </>,
    )
    for (const bar of [screen.getByTestId('top-bar'), screen.getByRole('navigation', { name: 'Workspace' }), screen.getByRole('region', { name: 'Row actions' }), screen.getByTestId('header')]) {
      expect(bar).not.toHaveClass('teal-glass')
      expect(bar).toHaveClass('teal-flow-bar')
    }
  })

  it('covers popups: menus and select lists', async () => {
    const user = userEvent.setup()
    render(<Menu label="Actions" trigger={<Button>Open</Button>} items={[{ id: 'edit', label: 'Edit', onSelect: () => {} }]} />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('menu')).toHaveClass('teal-glass')
  })

  it('covers an open select list', () => {
    render(<Select open aria-label="Service" options={[{ value: 'a', label: 'Gateway' }]} />)
    expect(screen.getByRole('listbox')).toHaveClass('teal-glass')
  })

  it.each(['center', 'left', 'right', 'bottom'] as const)('covers the %s dialog, over a scrim that does not blur', (placement) => {
    render(<Dialog open placement={placement} title="Delete rule?">Body</Dialog>)
    expect(screen.getByRole('dialog')).toHaveClass('teal-glass')
    expect(document.querySelector('.teal-dialog-overlay')?.className).not.toContain('backdrop-blur')
  })

  it('keeps a fullscreen dialog solid because nothing shows behind it', () => {
    render(<Dialog open placement="fullscreen" title="Editor">Body</Dialog>)
    expect(screen.getByRole('dialog')).not.toHaveClass('teal-glass')
  })

  it('covers toasts', () => {
    render(<Toaster />)
    void toast({ title: 'Saved', duration: Infinity })
    return screen.findByText('Saved').then((title) => {
      expect(title.closest('.teal-toast-root')).toHaveClass('teal-glass')
    })
  })

  it('leaves content solid: cards, tables and alerts', () => {
    render(
      <>
        <Card data-testid="card">Body</Card>
        <Alert title="Heads up" />
        <Table caption="Services" columns={[]} getRowKey={() => 'row'} rows={[]} />
      </>,
    )
    expect(screen.getByTestId('card')).not.toHaveClass('teal-glass')
    expect(screen.getByRole('status')).not.toHaveClass('teal-glass')
    expect(screen.getByRole('region', { name: 'Services table' })).not.toHaveClass('teal-glass')
  })
})

describe('Table column alignment', () => {
  it('leaves columns to start at the leading edge and ends numeric columns at the trailing edge', () => {
    render(
      <Table
        caption="Services"
        getRowKey={(row) => row.name}
        rows={[{ name: 'gateway', uptime: '99.98%' }]}
        columns={[
          { key: 'name', header: 'Service', cell: (row) => row.name },
          { key: 'uptime', header: 'Uptime', align: 'end', cell: (row) => row.uptime },
        ]}
      />,
    )
    expect(screen.getByRole('columnheader', { name: 'Service' }).closest('thead')).toHaveClass('teal-table-head')
    expect(screen.getByRole('columnheader', { name: 'Uptime' })).toHaveClass('teal-u-text-end')
    expect(screen.getByRole('cell', { name: '99.98%' })).toHaveClass('teal-u-text-end', 'teal-u-tabular-nums')
  })
})

describe('glass has two strengths', () => {
  it('is clear on bars, rails, panels and toasts', async () => {
    render(
      <>
        <TopBar data-testid="top-bar" />
        <Sidebar floating aria-label="Workspace" />
        <NavRail aria-label="Primary" />
        <Card variant="glass" data-testid="panel" />
        <Toaster />
      </>,
    )
    void toast({ title: 'Copied', duration: Infinity })
    const layers = [
      screen.getByTestId('top-bar'),
      screen.getByRole('navigation', { name: 'Workspace' }),
      screen.getByRole('navigation', { name: 'Primary' }),
      screen.getByTestId('panel'),
      (await screen.findByText('Copied')).closest('.teal-toast-root'),
    ]
    for (const layer of layers) {
      expect(layer).toHaveClass('teal-glass')
      expect(layer).not.toHaveClass('teal-glass-thick')
    }
  })

  it('is thick on menus, select lists and dialogs, which hold dense text', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Menu label="Actions" trigger={<Button>Open</Button>} items={[{ id: 'edit', label: 'Edit', onSelect: () => {} }]} />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('menu')).toHaveClass('teal-glass-thick')
    unmount()
    const select = render(<Select open aria-label="Service" options={[{ value: 'a', label: 'Gateway' }]} />)
    expect(screen.getByRole('listbox')).toHaveClass('teal-glass-thick')
    select.unmount()
    render(<Dialog open title="Delete rule?">Body</Dialog>)
    expect(screen.getByRole('dialog')).toHaveClass('teal-glass-thick')
  })

  it('puts the active item of glass navigation on its own solid base', () => {
    render(
      <>
        <NavRail aria-label="Primary"><NavRailItem active href="#a" icon={<i />} label="Home" /></NavRail>
        <Sidebar aria-label="Workspace"><SidebarItem active href="#b">Services</SidebarItem></Sidebar>
      </>,
    )
    expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('teal-u-bg-primary-container')
    expect(screen.getByRole('link', { name: 'Services' })).toHaveClass('teal-u-bg-primary-container')
  })

  it('writes a danger item in ink beside its red icon', async () => {
    const user = userEvent.setup()
    render(<Menu label="Actions" trigger={<Button>Open</Button>} items={[{ id: 'delete', label: 'Delete', icon: <i data-testid="icon" />, variant: 'danger', onSelect: () => {} }]} />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveClass('teal-u-text-on-surface')
    expect(screen.getByTestId('icon').parentElement).toHaveClass('teal-u-text-error')
  })
})
