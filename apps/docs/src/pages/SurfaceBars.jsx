import { Archive, Bell, Bold, Calendar, Folder, Home, Image, Italic, Link2, List, Mail, Music, Redo2, Search, Undo2, User } from 'lucide-react'
import {
  ActionBar,
  AnchorNav,
  BottomNav,
  BottomNavItem,
  BulkActionBar,
  Button,
  Card,
  Dock,
  DockItem,
  EcosystemShell,
  Field,
  FloatingActionButton,
  FloatingPanel,
  FloatingToolbar,
  IconButton,
  Input,
  SettingsShell,
  Sidebar,
  SidebarContent,
  SidebarItem,
  StepUpNotice,
  StickyHeader,
  SubNav,
  SubNavItem,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  TopBar,
  TopBarActions,
  TopBarBrand,
} from '@kryv/teal'

/** Bars and floating tools for the surface scenes page. All data is made up. */

const noop = () => undefined
const rows = ['Gateway answered in 42 ms', 'Nightly backup of the photo library and its thumbnails finished', 'Search index rebuilt', 'Mail relay restarted', 'Porch camera back online', 'Certificates renewed', 'Heating schedule changed', 'Two members signed in', 'Disk check passed', 'Garage door closed']
const list = (
  <ul className="m-0 grid list-none gap-0 p-0">
    {rows.map((row, index) => (
      <li key={row} className="flex items-center gap-3 border-0 border-t border-solid border-teal-on-surface/10 px-4 py-3 text-sm">
        <span aria-hidden="true" className={`size-7 shrink-0 rounded-lg ${['bg-teal-primary', 'bg-teal-error', 'bg-teal-tertiary', 'bg-teal-on-surface'][index % 4]}`} />
        {row}
      </li>
    ))}
  </ul>
)
const formatting = (
  <>
    <IconButton size="sm" label="Bold" aria-pressed className="teal-u-bg-primary/10 teal-u-text-primary"><Bold /></IconButton>
    <IconButton size="sm" label="Italic"><Italic /></IconButton>
    <IconButton size="sm" label="Insert link"><Link2 /></IconButton>
    <IconButton size="sm" label="Bulleted list" disabled><List /></IconButton>
  </>
)

/** @type {Record<string, import('react').ReactNode>} */
export const bars = {
  'flow-bars': (
    <div className="grid w-[40rem] max-w-[calc(100vw-3rem)] gap-4">
      <TopBar sticky={false} data-testid="top-bar"><TopBarBrand>Harbour</TopBarBrand><TopBarActions>{formatting}</TopBarActions></TopBar>
      <div className="h-48"><Sidebar aria-label="Workspace" data-testid="sidebar"><SidebarContent><SidebarItem active href="#services" icon={<Folder className="size-5" />}>Services</SidebarItem><SidebarItem href="#alerts" icon={<Bell className="size-5" />}>Alert rules</SidebarItem></SidebarContent></Sidebar></div>
      <ActionBar data-testid="action-bar"><Button size="sm" variant="ghost">Cancel</Button><Button size="sm">Save</Button></ActionBar>
      <StickyHeader data-testid="sticky-header" className="px-4 py-3 text-sm font-semibold">Members</StickyHeader>
    </div>
  ),
  'bottom-nav': (
    <BottomNav>
      <BottomNavItem active href="#home" icon={<Home className="size-5" />} label="Home" />
      <BottomNavItem href="#search" icon={<Search className="size-5" />} label="Search" />
      <BottomNavItem href="#calendar" icon={<Calendar className="size-5" />} label="Calendar" />
      <BottomNavItem badge={12} href="#alerts" icon={<Bell className="size-5" />} label="Alerts" />
      <BottomNavItem href="#profile" icon={<User className="size-5" />} label="Profile" />
    </BottomNav>
  ),
  dock: (
    <div className="pt-10">
      <Dock>
        <DockItem active icon={<Mail className="size-6" />} label="Mail" />
        <DockItem icon={<Music className="size-6" />} label="Music" />
        <DockItem active icon={<Folder className="size-6" />} label="Shared files" />
        <DockItem icon={<Image className="size-6" />} label="Photos" />
      </Dock>
    </div>
  ),
  'floating-toolbar': (
    <div className="relative h-14">
      <FloatingToolbar>{formatting}<ToolbarSeparator /><Button size="sm" variant="ghost">Comment</Button></FloatingToolbar>
    </div>
  ),
  'floating-panel': (
    <FloatingPanel
      anchor="top-left"
      defaultOpen
      title="Send feedback"
      footer={<><Button size="sm" variant="ghost">Cancel</Button><Button size="sm">Send</Button></>}
    >
      <div className="grid gap-3">
        <p className="m-0 text-sm text-teal-on-surface-variant">The page stays usable while this is open.</p>
        <Field label="Reply to" error="Enter a full address."><Input defaultValue="robin" /></Field>
      </div>
    </FloatingPanel>
  ),
  'action-bar': (
    <div className="h-80 w-[21rem] max-w-full overflow-y-auto rounded-2xl bg-teal-surface">
      {list}
      <ActionBar sticky><Button size="sm" variant="ghost">Discard</Button><Button size="sm">Save changes</Button></ActionBar>
    </div>
  ),
  'sticky-header': (
    <div data-scroller className="h-80 w-[21rem] max-w-full overflow-y-auto rounded-2xl bg-teal-surface">
      <StickyHeader className="flex items-center justify-between px-4 py-2.5">
        <h2 className="m-0 text-sm font-semibold">Recent activity</h2>
        <span className="text-xs text-teal-on-surface-variant">10 events</span>
      </StickyHeader>
      {list}
    </div>
  ),
  'floating-action-button': (
    <FloatingActionButton
      defaultOpen
      direction="down"
      position="top-left"
      label="Add"
      actions={[{ label: 'Upload photos', icon: <Image className="size-4" />, onClick: noop }, { label: 'New folder', icon: <Folder className="size-4" />, onClick: noop }]}
    />
  ),
  'floating-action-extended': <FloatingActionButton position="top-left" label="Compose" extendedLabel="Compose" icon={<Mail className="size-5" />} />,
  'page-bars': (
    <Card className="w-[30rem] max-w-[calc(100vw-2rem)]">
      <div className="grid gap-5">
        <SubNav>
          <SubNavItem active href="#general">General</SubNavItem>
          <SubNavItem href="#members">Members</SubNavItem>
          <SubNavItem href="#billing">Billing</SubNavItem>
        </SubNav>
        <Toolbar aria-label="Editor" className="w-fit">
          <ToolbarGroup><IconButton size="sm" label="Undo"><Undo2 /></IconButton><IconButton size="sm" label="Redo" disabled><Redo2 /></IconButton></ToolbarGroup>
          <ToolbarSeparator />
          <ToolbarGroup>{formatting}</ToolbarGroup>
        </Toolbar>
        <BulkActionBar count={3} onClear={noop}>
          <Button size="sm" variant="secondary"><Archive className="size-4" />Archive</Button>
          <Button size="sm" variant="danger">Delete</Button>
        </BulkActionBar>
        <AnchorNav
          defaultActiveId="access"
          items={[{ id: 'overview', label: 'Overview' }, { id: 'access', label: 'Access', children: [{ id: 'roles', label: 'Roles' }] }, { id: 'danger', label: 'Remove the workspace and all of its data' }]}
        />
        <ActionBar className="-mx-5 -mb-5"><Button size="sm" variant="ghost">Discard</Button><Button size="sm">Save</Button></ActionBar>
      </div>
    </Card>
  ),
  'settings-shell': (
    <SettingsShell
      accent="--teal-color-product-trict"
      title="Risk"
      description="Limits the worker checks before any order goes out."
      sections={[
        { label: 'Trict', items: [{ id: 'account', label: 'Account', href: '#account' }, { id: 'risk', label: 'Risk', href: '#risk', current: true }, { id: 'ai', label: 'Research notes', href: '#ai' }] },
        { label: 'Ecosystem', items: [{ id: 'home', label: 'Home settings', href: '#home' }] },
      ]}
      notice={<StepUpNotice title="Confirm it is you" action={<Button size="sm">Verify</Button>}>Changing a limit needs a fresh sign-in.</StepUpNotice>}
      saveBar={<><Button size="sm">Save changes</Button><Button size="sm" variant="ghost">Discard</Button></>}
    >
      <Field label="Most risk per trade"><Input defaultValue="1.0%" /></Field>
    </SettingsShell>
  ),
  'ecosystem-shell': (
    <div className="fixed inset-0">
      <EcosystemShell
        home={{ href: '#home', label: 'Home' }}
        destinations={[
          { id: 'photos', label: 'Photos', href: '#photos', current: true, status: 'healthy' },
          { id: 'yang', label: 'Yang', href: '#yang', status: 'degraded' },
          { id: 'trict', label: 'Trict', href: '#trict' },
        ]}
        settingsHref="#settings"
        user={{ name: 'Robin Vale', email: 'robin@harbour.example' }}
        topBar={<p className="m-0 px-4 py-3 text-sm font-semibold md:pl-24">Library</p>}
      >
        <div className="p-4 md:pl-24">{list}</div>
      </EcosystemShell>
    </div>
  ),
}
