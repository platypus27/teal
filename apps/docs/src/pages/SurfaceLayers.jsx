import { Activity, Bell, Camera, Clock, Copy, Gauge, LineChart, Pencil, Server, Settings, Trash2 } from 'lucide-react'
import {
  AccountMenu,
  AppSwitcher,
  Button,
  Checkbox,
  ColorPicker,
  Combobox,
  Command,
  DatePicker,
  Field,
  Input,
  MentionInput,
  Menu,
  Menubar,
  NavigationMenu,
  PhoneInput,
  Popconfirm,
  Popover,
  Select,
  ShareButton,
  SplitButton,
  TimezoneSelect,
  Tour,
  TreeSelect,
} from '@kryv/teal'

/**
 * One floating layer at a time, for the surface scenes page (?scene=layer).
 * Each entry holds the rows and states that are hardest to read on glass: a
 * selected row, a disabled row, a long label, and red text. All data is made up.
 */

const noop = () => undefined
const trigger = <Button variant="secondary">Open</Button>
const items = [
  { id: 'edit', label: 'Edit rule', icon: <Pencil />, onSelect: noop },
  { id: 'copy', label: 'Duplicate', icon: <Copy />, onSelect: noop },
  { id: 'pause', label: 'Pause alerts', icon: <Bell />, disabled: true, onSelect: noop },
  { id: 'delete', label: 'Delete rule', icon: <Trash2 />, variant: /** @type {const} */ ('danger'), separatorBefore: true, onSelect: noop },
  { id: 'reset', label: 'Reset history', variant: /** @type {const} */ ('danger'), onSelect: noop },
]
const options = [
  { value: 'gateway', label: 'Gateway' },
  { value: 'backup', label: 'Nightly backup of the photo library and its thumbnails' },
  { value: 'search', label: 'Search', disabled: true },
  { value: 'relay', label: 'Mail relay' },
]
const tree = [
  { value: 'home', label: 'Home', children: [{ value: 'garage', label: 'Garage' }, { value: 'porch', label: 'Porch', disabled: true }] },
  { value: 'cabin', label: 'Cabin', children: [{ value: 'dock', label: 'Dock' }] },
  { value: 'office', label: 'Office' },
]
const december = new Date(2026, 11, 16)

/** @type {Record<string, import('react').ReactNode>} */
export const layers = {
  menu: <Menu label="Rule actions" align="start" trigger={trigger} items={items} />,
  'split-button': <SplitButton label="Deploy" items={items} onClick={noop} />,
  menubar: <Menubar label="Editor" menus={[{ label: 'File', items }, { label: 'View', items }]} />,
  'account-menu': (
    <AccountMenu
      align="start"
      user={{ name: 'Robin Vale', email: 'robin@harbour.example' }}
      items={[{ id: 'sessions', label: 'Active sessions', icon: <Clock />, onSelect: noop }]}
      appSignOut={{ label: 'Sign out of Photos', onSelect: noop }}
      ssoSignOut={{ label: 'Sign out everywhere', onSelect: noop }}
    />
  ),
  'app-switcher': (
    <AppSwitcher
      align="start"
      trigger={trigger}
      homeHref="#home"
      homeLabel="Home"
      apps={[
        { id: 'yang', label: 'Yang Operations', href: '#yang', icon: <Gauge /> },
        { id: 'photos', label: 'Photos', href: '#photos', icon: <Camera />, current: true },
        { id: 'trict', label: 'Trict', href: '#trict', icon: <LineChart /> },
      ]}
    />
  ),
  'navigation-menu': (
    <NavigationMenu
      label="Harbour"
      items={[
        {
          type: 'panel',
          label: 'Products',
          content: (
            <div className="grid w-64 gap-3">
              <a href="#reports" className="teal-focus-ring flex gap-3 rounded-lg text-sm font-semibold text-teal-on-surface no-underline"><LineChart className="size-5" />Reports</a>
              <a href="#members" className="teal-focus-ring flex gap-3 rounded-lg text-sm font-semibold text-teal-on-surface no-underline"><Server className="size-5" />Services</a>
              <p className="m-0 text-sm text-teal-on-surface-variant">Usage and reliability trends for every service.</p>
            </div>
          ),
        },
        { type: 'link', label: 'Pricing', href: '#pricing', active: true },
      ]}
    />
  ),
  popover: (
    <Popover label="Status filters" align="start" trigger={trigger}>
      <div className="grid gap-3">
        <h2 className="m-0 font-teal-headline text-base font-bold">Status</h2>
        <Input label="Name" placeholder="Backup failures" />
        <Field label="Owner" error="Enter a full address."><Input defaultValue="robin" /></Field>
        <Checkbox label="Active" defaultChecked />
        <Checkbox label="Paused" />
        <Button size="sm">Apply filters</Button>
      </div>
    </Popover>
  ),
  'hover-card': (
    <Popover label="Robin Vale" align="start" openOn="hover" openDelay={0} trigger={trigger}>
      <p className="m-0 text-sm font-semibold">Robin Vale</p>
      <p className="m-0 text-sm text-teal-on-surface-variant">On call until Friday. Last seen 4 minutes ago.</p>
      <a href="#robin" className="text-sm font-semibold underline">Open profile</a>
    </Popover>
  ),
  popconfirm: <Popconfirm tone="danger" title="Remove Robin?" message="They lose access to this workspace immediately." confirmText="Remove" trigger={trigger} />,
  'share-button': <ShareButton url="https://harbour.example/report" />,
  'color-picker': <ColorPicker label="Accent" defaultValue="#065a60" onChange={noop} />,
  select: <Select aria-label="Service" defaultValue="backup" options={options} />,
  combobox: <Combobox label="Service" defaultValue="gateway" options={options} />,
  'combobox-empty': <Combobox label="Service" emptyMessage="No service matches" options={[]} />,
  'combobox-multiple': <Combobox multiple label="Services" defaultValue={['gateway', 'relay']} options={options} />,
  'timezone-select': <TimezoneSelect label="Time zone" defaultValue="Europe/London" />,
  'tree-select': <TreeSelect label="Place" defaultExpandedValues={['home']} defaultValue="garage" options={tree} />,
  'tree-select-columns': <TreeSelect display="columns" label="Place" defaultValue={['home', 'garage']} options={tree} />,
  'date-picker': <DatePicker label="Due date" mode="datetime" defaultValue={december} maxDate={new Date(2026, 11, 29)} />,
  'date-range': <DatePicker label="Dates" selection="range" defaultValue={{ from: new Date(2026, 11, 8), to: december }} />,
  'date-month': <DatePicker label="Month" mode="month" defaultValue={december} />,
  'phone-input': <PhoneInput label="Phone" defaultValue="+14155552671" />,
  'mention-input': <MentionInput label="Comment" options={options} />,
  command: (
    <Command
      defaultOpen
      groups={[
        {
          label: 'Go to',
          items: [
            { id: 'services', label: 'Services', hint: 'G S', icon: <Server />, onSelect: noop },
            { id: 'activity', label: 'Activity', hint: 'G A', icon: <Activity />, onSelect: noop },
          ],
        },
        { label: 'Actions', items: [{ id: 'settings', label: 'Open settings', icon: <Settings />, onSelect: noop }] },
      ]}
    />
  ),
  tour: (
    <>
    <Button id="tour-target" variant="secondary">Services</Button>
    <Tour
      open
      onOpenChange={noop}
      steps={[
        { target: '#tour-target', title: 'Your services', content: 'Every service you can reach is listed here, with its state.' },
        { target: '#tour-target', title: 'Alerts', content: 'You choose when to be told.' },
      ]}
    />
    </>
  ),
}
