import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { AccountMenu } from '../src/AccountMenu'
import { AppSwitcher } from '../src/AppSwitcher'
import { Button } from '../src/Button'
import { ColorPicker } from '../src/ColorPicker'
import { Combobox } from '../src/Combobox'
import { Command } from '../src/Command'
import { DatePicker } from '../src/DatePicker'
import { MentionInput } from '../src/MentionInput'
import { Menu } from '../src/Menu'
import { Menubar } from '../src/Menubar'
import { NavigationMenu } from '../src/NavigationMenu'
import { NotificationCenter } from '../src/NotificationCenter'
import { PhoneInput } from '../src/PhoneInput'
import { Popconfirm } from '../src/Popconfirm'
import { Popover } from '../src/Popover'
import { Select } from '../src/Select'
import { ShareButton } from '../src/ShareButton'
import { SplitButton } from '../src/SplitButton'
import { TimezoneSelect } from '../src/TimezoneSelect'
import { Tour } from '../src/Tour'
import { TreeSelect } from '../src/TreeSelect'
import { popupClasses } from '../src/layer-classes'

type User = ReturnType<typeof userEvent.setup>

const trigger = <Button>Open</Button>
const items = [{ id: 'edit', label: 'Edit', onSelect: () => {} }]
const options = [{ value: 'a', label: 'Gateway' }, { value: 'b', label: 'Backup' }]
const click = (name: string | RegExp) => (user: User) => user.click(screen.getByRole('button', { name }))
const clickCombobox = (user: User) => user.click(screen.getByRole('combobox'))

const popups: [string, ReactElement, ((user: User) => Promise<void>)?][] = [
  ['Menu', <Menu label="Actions" trigger={trigger} items={items} />, click('Open')],
  ['Select', <Select open aria-label="Service" options={options} />],
  ['Popover', <Popover defaultOpen label="Filters" trigger={trigger}>Body</Popover>],
  ['Popover on hover', <Popover defaultOpen openOn="hover" label="Profile" trigger={trigger}>Body</Popover>],
  ['Popconfirm', <Popconfirm defaultOpen title="Remove?" trigger={trigger} />],
  ['ShareButton', <ShareButton url="https://harbour.example" />, click(/share/i)],
  ['ColorPicker', <ColorPicker label="Accent" onChange={() => {}} />, click('Accent')],
  ['Combobox', <Combobox aria-label="Service" options={options} />, clickCombobox],
  ['Combobox, multiple', <Combobox multiple aria-label="Services" options={options} />, clickCombobox],
  ['TimezoneSelect', <TimezoneSelect label="Zone" />, clickCombobox],
  ['TreeSelect', <TreeSelect label="Office" options={options} />, clickCombobox],
  ['DatePicker', <DatePicker label="Due" />, (user) => user.click(screen.getByLabelText('Due'))],
  ['PhoneInput', <PhoneInput label="Phone" />, clickCombobox],
  ['Menubar', <Menubar menus={[{ label: 'File', items }]} />, (user) => user.click(screen.getByRole('menuitem', { name: 'File' }))],
  ['NavigationMenu', <NavigationMenu label="Main" items={[{ type: 'panel', label: 'Products', content: 'Body' }]} />, click('Products')],
  ['AccountMenu', <AccountMenu user={{ name: 'Robin Vale' }} />, click('Robin Vale')],
  ['AppSwitcher', <AppSwitcher apps={[]} homeHref="#" homeLabel="Home" trigger={trigger} />, click('Open')],
  ['NotificationCenter', <NotificationCenter defaultOpen items={[]} trigger={trigger} />],
  ['SplitButton', <SplitButton label="Deploy" items={items} onClick={() => {}} />, click('More actions')],
  ['MentionInput', <MentionInput aria-label="Comment" options={options} />, (user) => user.type(screen.getByRole('textbox'), '@')],
]

describe('every popup is the same thick glass', () => {
  it.each(popups)('%s', async (_name, element, open) => {
    const user = userEvent.setup()
    render(element)
    await open?.(user)
    const layers = document.querySelectorAll('.teal-popper-content')
    expect(layers).toHaveLength(1)
    expect(layers[0]).toHaveClass(...popupClasses.split(' '))
    expect(layers[0]).not.toHaveClass('teal-overlay-surface')
  })

  it('covers a tour step', () => {
    render(<Tour open onOpenChange={() => {}} steps={[{ target: '#none', title: 'Welcome', content: 'Body' }]} />)
    expect(screen.getByRole('dialog')).toHaveClass('teal-glass', 'teal-glass-thick')
  })

  it('covers the command palette, and keeps the full page search solid', () => {
    const { unmount } = render(<Command open groups={[]} />)
    expect(screen.getByRole('dialog')).toHaveClass('teal-glass', 'teal-glass-thick', 'teal-glass-modal')
    unmount()
    render(<Command open>{() => 'Results'}</Command>)
    expect(screen.getByRole('dialog')).not.toHaveClass('teal-glass')
  })
})

describe('rows in a popup', () => {
  it('marks where the person is now in the app switcher, not only for screen readers', async () => {
    const user = userEvent.setup()
    render(<AppSwitcher apps={[{ id: 'photos', label: 'Photos', href: '#', current: true }, { id: 'yang', label: 'Yang', href: '#' }]} homeHref="#" homeLabel="Home" trigger={trigger} />)
    await click('Open')(user)
    expect(screen.getByRole('menuitem', { name: 'Photos' })).toHaveClass('teal-u-bg-primary-container')
    expect(screen.getByRole('menuitem', { name: 'Yang' })).not.toHaveClass('teal-u-bg-primary-container')
  })
})
