import {
  AccountMenu,
  ActionSheet,
  AlertDialog,
  AppSwitcher,
  BlockingOverlay,
  Button,
  Combobox,
  CookieConsent,
  DatePicker,
  Dialog,
  FloatingActionButton,
  FloatingPanel,
  ImageViewer,
  Lightbox,
  Menu,
  Menubar,
  NavigationMenu,
  NotificationCenter,
  Popconfirm,
  Popover,
  PromptDialog,
  ColorPicker,
  SplitButton,
  TimePicker,
  Tooltip,
} from '@kryv/teal'

// A trigger the test presses (data-tc-open), moves onto (data-tc-hover) or focuses (data-tc-focus)
// when the component has no prop that opens it.
const press = (label) => <Button data-tc-open type="button">{label}</Button>
const hover = (label) => <Button data-tc-hover type="button">{label}</Button>
/** @type {import('@kryv/teal').MenuItem[]} */
const menuItems = [
  { id: 'open', label: 'Open', onSelect: () => {} },
  { id: 'disabled', label: 'Disabled', disabled: true, onSelect: () => {} },
  { id: 'delete', label: 'Delete', variant: 'danger', separatorBefore: true, onSelect: () => {} },
]
const picture = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%2280%22%3E%3Crect width=%22120%22 height=%2280%22 fill=%22%23087%22/%3E%3C/svg%3E'

/**
 * Layers that open over the page. Those with an open prop are rendered open; the others get a
 * trigger the test presses, and it probes what appears.
 * @type {Record<string, (cls: (slot?: string) => string) => import('react').ReactNode>}
 */
export const overlays = {
  Dialog: (c) => (
    <>
      <Dialog open title="Dialog" description="A dialog" footer={<Button>Save</Button>} className={c()}>Body</Dialog>
    </>
  ),
  AlertDialog: (c) => (
    <AlertDialog defaultOpen title="Delete it?" description="This cannot be undone" tone="danger" trigger={<Button>Delete</Button>} className={c()} />
  ),
  Popconfirm: (c) => (
    <Popconfirm defaultOpen title="Delete it?" message="This cannot be undone" tone="danger" trigger={<Button>Delete</Button>} className={c()} />
  ),
  Popover: (c) => (
    <Popover defaultOpen label="Filters" trigger={<Button>Filters</Button>} className={c()}>Popover body</Popover>
  ),
  PromptDialog: (c) => <PromptDialog defaultOpen title="Rename" label="Name" className={c()} />,
  ActionSheet: (c) => (
    <ActionSheet defaultOpen title="Actions" actions={[{ label: 'Share' }, { label: 'Disabled', disabled: true }, { label: 'Delete', destructive: true }]} className={c()} />
  ),
  Lightbox: (c) => <Lightbox defaultOpen images={[{ src: picture, alt: 'One', caption: 'One' }, { src: picture, alt: 'Two' }]} className={c()} />,
  FloatingPanel: (c) => <FloatingPanel defaultOpen title="Panel" footer={<Button>Done</Button>} className={c()}>Panel body</FloatingPanel>,
  CookieConsent: (c) => <CookieConsent defaultOpen message="We use cookies" manageHref="#manage" className={c()} />,
  NotificationCenter: (c) => (
    <NotificationCenter
      defaultOpen
      trigger={<Button>Inbox</Button>}
      items={[
        { id: 'a', appLabel: 'Home', href: '#a', title: 'Backup finished', timestamp: '2m', severity: 'success' },
        { id: 'b', appLabel: 'Photos', href: '#b', title: 'Import failed', timestamp: '1h', severity: 'danger', read: true },
      ]}
      className={c()}
    />
  ),
  Tooltip: (c) => (
    <Tooltip content="Tooltip" delayDuration={0} className={c()}>{hover('Hover me')}</Tooltip>
  ),
  Menu: (c) => (
    <>
      <Menu items={menuItems} trigger={press('Menu')} className={c()} />
    </>
  ),
  Menubar: (c) => <Menubar menus={[{ label: 'File', items: menuItems }, { label: 'Edit', items: menuItems }]} className={c()} />,
  NavigationMenu: (c) => (
    <NavigationMenu
      label="Main"
      items={[
        { type: 'link', label: 'Home', href: '#home', active: true },
        { type: 'panel', label: 'Products', content: <p>Panel</p> },
      ]}
      className={c()}
    />
  ),
  AppSwitcher: (c) => (
    <AppSwitcher
      trigger={press('Apps')}
      homeHref="#home"
      homeLabel="Home"
      apps={[{ id: 'yang', label: 'Yang', href: '#yang', current: true }, { id: 'photos', label: 'Photos', href: '#photos' }]}
      className={c()}
    />
  ),
  AccountMenu: (c) => <AccountMenu user={{ name: 'Ada Lovelace', email: 'ada@example.com' }} className={c()} />,
  SplitButton: (c) => (
    <>
      <SplitButton label="Save" items={menuItems} onClick={() => {}} className={c()} />
      <SplitButton label="Disabled" disabled items={menuItems} onClick={() => {}} className={c()} />
    </>
  ),
  Combobox: (c) => (
    <>
      <Combobox aria-label="Plain" options={[{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }]} className={c()} />
      <Combobox aria-label="Multiple" multiple options={[{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }]} className={c()} />
      <Combobox aria-label="Disabled" disabled options={[]} className={c()} />
    </>
  ),
  DatePicker: (c) => (
    <>
      <DatePicker aria-label="Date" className={c()} />
      <DatePicker aria-label="Disabled" disabled className={c()} />
    </>
  ),
  TimePicker: (c) => <TimePicker label="Time" className={c()} />,
  ColorPicker: (c) => <ColorPicker label="Colour" className={c()} />,
  FloatingActionButton: (c) => (
    <FloatingActionButton
      defaultOpen
      label="Create"
      actions={[{ label: 'Note', onClick: () => {} }]}
      className={c()}
    />
  ),
  BlockingOverlay: (c) => <BlockingOverlay visible label="Working" className={c()} />,
  ImageViewer: (c) => <ImageViewer src={picture} alt="Picture" className={c()} />,
}

/** Opening by hand, for a component whose trigger is its own. */
export const openers = {
  Menubar: '[role="menubar"] [role="menuitem"]',
  NavigationMenu: 'button[aria-expanded]',
  AccountMenu: 'button[aria-haspopup]',
  SplitButton: 'button[aria-haspopup]',
  Combobox: '[role="combobox"]',
  DatePicker: 'input[aria-haspopup]',
  TimePicker: 'button[aria-haspopup], input',
  ColorPicker: 'button[aria-haspopup], button',
}
