import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Activity, Bell, Copy, Home, Image, LayoutGrid, Menu as MenuIcon, MoreHorizontal, Pencil, Plus, Search, Server, Settings, Trash2, TrendingUp } from 'lucide-react'
import {
  Alert,
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  IconButton,
  Input,
  Menu,
  NavRail,
  NavRailItem,
  RadioGroup,
  Select,
  Sidebar,
  SidebarContent,
  SidebarItem,
  SidebarSection,
  Sparkline,
  Stat,
  Switch,
  Table,
  Tabs,
  TextArea,
  Toaster,
  TooltipProvider,
  TopBar,
  TopBarActions,
  TopBarBrand,
  VoxelMotif,
  toast,
} from '@kryv/teal'
import { bars } from './SurfaceBars'
import { content as contentScenes } from './SurfaceContent'
import { data } from './SurfaceData'
import { forms } from './SurfaceForms'
import { layers } from './SurfaceLayers'
import { modals } from './SurfaceModals'

/**
 * Whole-screen scenes that put real components in the situations the surface
 * rules are about: solid content on a page, and glass over content or art.
 * The browser tests measure rendered contrast here. All data is made up.
 * Pick one with ?scene=dashboard|form|dialog|art, or one floating component with
 * ?scene=layer&layer=menu, or solid content with ?scene=content&content=data-tables, and add &wash=1 for the page wash.
 */

/** @type {{ name: string, status: string, tone: 'success' | 'danger' | 'neutral' | 'info' | 'warning', uptime: string, response: string }[]} */
const services = [
  { name: 'gateway', status: 'Healthy', tone: 'success', uptime: '99.98%', response: '42 ms' },
  { name: 'photo-index', status: 'Delayed', tone: 'warning', uptime: '99.71%', response: '118 ms' },
  { name: 'backup', status: 'Failed', tone: 'danger', uptime: '97.20%', response: 'n/a' },
  { name: 'search', status: 'Paused', tone: 'neutral', uptime: '99.94%', response: '63 ms' },
  { name: 'mail-relay', status: 'Healthy', tone: 'success', uptime: '99.99%', response: '35 ms' },
  { name: 'thumbnails', status: 'Updating', tone: 'info', uptime: '99.62%', response: '87 ms' },
]

/** @type {import('@kryv/teal').TableColumn<(typeof services)[number]>[]} */
const columns = [
  { key: 'name', header: 'Service', cell: (row) => <span className="whitespace-nowrap font-semibold">{row.name}</span> },
  { key: 'status', header: 'Status', cell: (row) => <Badge variant={row.tone}>{row.status}</Badge> },
  { key: 'uptime', header: 'Uptime', align: 'end', cell: (row) => row.uptime },
  { key: 'response', header: 'Response', align: 'end', cell: (row) => row.response },
]

/** @type {import('@kryv/teal').MenuItem[]} */
const menuItems = [
  { id: 'edit', label: 'Edit rule', icon: <Pencil />, onSelect: () => {} },
  { id: 'copy', label: 'Duplicate', icon: <Copy />, onSelect: () => {} },
  { id: 'pause', label: 'Pause alerts', icon: <Bell />, disabled: true, onSelect: () => {} },
  { id: 'delete', label: 'Delete rule', icon: <Trash2 />, variant: 'danger', separatorBefore: true, onSelect: () => {} },
]

/** @type {{ name: string, status: string, tone: 'success' | 'danger' | 'warning' }[]} */
const houseStatus = [
  { name: 'Garage door', status: 'Left open', tone: 'danger' },
  { name: 'Doorbell battery', status: '18% left', tone: 'warning' },
  { name: 'Front door', status: 'Locked', tone: 'success' },
]

const icon = 'size-5'

function Shell({ children, title, wash }) {
  return (
    <AppShell className={wash ? 'teal-page-wash' : undefined}>
      <AppShellHeader>
        <TopBar sticky={false} className="px-4 sm:px-6 lg:px-6">
          <IconButton label="Open navigation" className="lg:hidden"><MenuIcon /></IconButton>
          <TopBarBrand className="font-teal-headline text-lg font-extrabold">Harbour</TopBarBrand>
          <TopBarActions className="gap-2">
            <IconButton label="Search"><Search /></IconButton>
            <IconButton label="Notifications"><Bell /></IconButton>
            <Avatar name="Robin Vale" size="sm" />
          </TopBarActions>
        </TopBar>
      </AppShellHeader>
      <AppShellSidebar width="auto" className="sticky top-16 hidden h-[calc(100dvh-4rem)] self-start lg:block">
        <Sidebar aria-label="Workspace">
          <SidebarContent className="pt-4">
            <SidebarSection label="Workspace">
              <SidebarItem href="#overview" icon={<LayoutGrid className={icon} />}>Overview</SidebarItem>
              <SidebarItem href="#services" active icon={<Server className={icon} />}>Services</SidebarItem>
              <SidebarItem as="button" type="button" icon={<Activity className={icon} />}>Activity</SidebarItem>
            </SidebarSection>
            <SidebarSection label="Manage">
              <SidebarItem href="#alerts" icon={<Bell className={icon} />}>Alert rules</SidebarItem>
              <SidebarItem href="#settings" icon={<Settings className={icon} />}>Settings</SidebarItem>
            </SidebarSection>
          </SidebarContent>
        </Sidebar>
      </AppShellSidebar>
      <AppShellMain className="px-4 pb-10 pt-6 sm:px-8 sm:pt-8">
        <div className="mx-auto grid max-w-6xl gap-6">
          <h1 className="font-teal-headline text-3xl font-extrabold tracking-tight">{title}</h1>
          {children}
        </div>
      </AppShellMain>
    </AppShell>
  )
}

function Overview() {
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <Stat label="Requests" value="18,240" delta={{ direction: 'up', value: '12%' }}>
            <Sparkline aria-label="Requests, last 7 days" className="w-full" preserveAspectRatio="none" data={[8, 12, 10, 18, 16, 24, 27]} variant="area" width={200} />
          </Stat>
        </Card>
        <Card>
          <Stat label="Failed jobs" value="3" delta={{ direction: 'up', tone: 'danger', value: '2' }}>
            <Sparkline aria-label="Failed jobs, last 7 days" className="w-full" preserveAspectRatio="none" data={[1, 1, 4, 2, 5, 3, 6]} width={200} />
          </Stat>
        </Card>
        <Card><Stat label="Storage used" value="71%" description="1.4 TB of 2 TB" /></Card>
        <Card><Stat label="Response time" value="64 ms" delta={{ direction: 'down', tone: 'success', value: '9 ms' }} description="Median, last hour" /></Card>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[1.7fr_1fr]">
        <Table caption="Services" columns={columns} getRowKey={(row) => row.name} rows={services} />
        <div className="grid gap-3">
          <Alert variant="info" title="Maintenance tonight">Starts at 23:00.</Alert>
          <Alert variant="success" title="Backup finished">Took 41 seconds.</Alert>
          <Alert variant="warning" title="Disk filling up">About 9 weeks left.</Alert>
          <Alert variant="danger" title="Export failed">Stopped at 71%.</Alert>
        </div>
      </div>
    </div>
  )
}

function DashboardScene({ wash }) {
  return (
    <Shell title="Services" wash={wash}>
      <Tabs
        aria-label="Service views"
        defaultValue="overview"
        items={[
          { value: 'overview', label: 'Overview', content: <Overview /> },
          { value: 'alerts', label: 'Alerts', content: 'Alerts' },
          { value: 'history', label: 'History', content: 'History' },
        ]}
      />
    </Shell>
  )
}

function FormScene({ wash }) {
  return (
    <Shell title="New alert rule" wash={wash}>
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card
          title="Rule details"
          actions={<Menu label="Rule actions" trigger={<IconButton label="Rule actions" variant="secondary"><MoreHorizontal /></IconButton>} items={menuItems} />}
        >
          <form className="grid gap-5" onSubmit={(event) => event.preventDefault()}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Name" defaultValue="Backup failures" />
              <Input label="Notify" defaultValue="robin@harbour.example" />
            </div>
            <div className="grid gap-1.5">
              <span className="text-sm font-semibold">Service</span>
              <Select aria-label="Service" defaultValue="backup" options={services.map(({ name }) => ({ value: name, label: name }))} />
            </div>
            <TextArea label="Message" defaultValue="The nightly backup did not finish." description="Sent with every alert." />
            <RadioGroup
              label="When to alert"
              defaultValue="every"
              options={[{ value: 'every', label: 'Every failure' }, { value: 'second', label: 'After two failures in a row' }]}
            />
            <Checkbox label="Also send an email" defaultChecked />
            <Checkbox label="Include the log" />
            <div className="flex flex-wrap justify-end gap-3">
              <Button variant="ghost">Cancel</Button>
              <Button variant="secondary">Send a test</Button>
              <Button><Plus aria-hidden="true" className="size-4" />Create rule</Button>
            </div>
          </form>
        </Card>
        <div className="grid gap-5">
          <Card title="Schedule">
            <div className="grid gap-4">
              <Switch label="Active" description="Alerts are sent when a check fails." defaultChecked />
              <Switch label="Quiet at night" description="Hold alerts from 23:00 to 07:00." />
            </div>
          </Card>
          <Alert variant="warning" title="No test sent yet">Send a test before you rely on this rule.</Alert>
        </div>
      </div>
    </Shell>
  )
}

function DialogScene({ wash }) {
  const [open, setOpen] = useState(true)
  return (
    <>
      <DashboardScene wash={wash} />
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Delete this rule?"
        description="You will stop getting alerts when the nightly backup fails."
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button variant="danger">Delete rule</Button></>}
      >
        <Input label="Type the rule name to confirm" placeholder="Backup failures" />
      </Dialog>
    </>
  )
}

/** @type {import('@kryv/teal').VoxelMotifId[]} */
const motifs = ['home', 'photos-tree', 'yang', 'trict', 'twinkle', 'photos-windmill']

/** Stand-in art: a field of the shipped voxel motifs over sky, meadow and shade. */
function VoxelField() {
  return (
    <div data-scene-art aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden bg-[linear-gradient(115deg,#e4f0f2_0_22%,#9cc3cc_22%_50%,#6f9a5a_50%_76%,#4a5f3c_76%)]">
      <div className="flex flex-wrap gap-2 p-2">
        {Array.from({ length: 96 }, (_, index) => <VoxelMotif key={index} motif={motifs[index % motifs.length]} size={150} />)}
      </div>
    </div>
  )
}

function ArtScene() {
  return (
    <div className="relative isolate min-h-dvh p-4 text-teal-on-surface sm:p-5">
      <VoxelField />
      <div className="fixed left-5 top-1/2 hidden -translate-y-1/2 sm:block">
        <NavRail aria-label="Harbour">
          <NavRailItem active href="#home" icon={<Home className={icon} />} label="Home" />
          <NavRailItem href="#services" icon={<Server className={icon} />} label="Services" />
          <NavRailItem badge href="#photos" icon={<Image className={icon} />} label="Photos" />
          <NavRailItem href="#settings" icon={<Settings className={icon} />} label="Settings" />
        </NavRail>
      </div>
      <div className="grid gap-4 sm:ml-20 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <Card variant="glass" className="w-fit max-w-full">
          <p className="text-sm text-teal-on-surface-variant">Tuesday 22 December</p>
          <h1 className="font-teal-headline text-3xl font-extrabold tracking-tight">Good morning, Robin</h1>
        </Card>
        <div className="grid gap-4">
          <Card variant="glass" title="Needs you" actions={<Badge variant="danger">1 failed</Badge>}>
            <p className="text-sm text-teal-on-surface-variant">The nightly backup stopped at 71%.</p>
            <div className="mt-4 flex gap-3">
              <Button size="sm">Run again</Button>
              <Button size="sm" variant="secondary">View log</Button>
            </div>
          </Card>
          <Card variant="glass">
            <div className="flex items-start justify-between gap-3">
              <Stat label="Photos this month" value="1,284" description="214 waiting to be sorted" />
              <Badge variant="success"><TrendingUp aria-hidden="true" className="size-3.5" />Up 18%</Badge>
            </div>
          </Card>
          <Card variant="glass" title="House">
            <div className="grid gap-4">
              <Switch label="Porch light" defaultChecked />
              <Switch label="Evening scene" description="Starts at sunset." />
              {houseStatus.map(({ name, status, tone }) => (
                <p key={name} className="flex items-center justify-between gap-3 text-sm font-medium">{name}<Badge variant={tone}>{status}</Badge></p>
              ))}
              <a href="#house" className="justify-self-start text-sm font-semibold underline underline-offset-4">Open house controls</a>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

/** One floating layer over the art, picked with &layer=. */
function LayerScene({ layer }) {
  return (
    <div className="relative isolate min-h-dvh p-4 text-teal-on-surface sm:p-6">
      <VoxelField />
      <h1 className="sr-only">Layer</h1>
      <div id="layer" className="w-fit min-w-72 max-w-full">{{ ...layers, ...bars, ...modals, ...forms }[layer]}</div>
    </div>
  )
}

/** Solid content on a plain page, picked with &content=. */
function ContentScene({ content }) {
  return (
    <div className="min-h-dvh bg-[var(--teal-surface-page)] p-4 text-teal-on-surface sm:p-6">
      <h1 className="sr-only">Content</h1>
      <div id="content">{{ ...data, ...contentScenes }[content]}</div>
    </div>
  )
}

const scenes = { content: ContentScene, dashboard: DashboardScene, form: FormScene, dialog: DialogScene, art: ArtScene, layer: LayerScene }

export function SurfaceScenesPage() {
  const [params] = useSearchParams()
  const Scene = scenes[params.get('scene')] ?? DashboardScene
  return (
    <TooltipProvider delayDuration={0}>
      <Scene wash={params.get('wash') === '1'} layer={params.get('layer')} content={params.get('content')} />
      {params.get('toast') === '1' ? (
        <button type="button" className="sr-only" onClick={() => toast({ title: 'Backup started', description: 'We will tell you when it finishes.', duration: Infinity, variant: 'success' })}>
          Show toast
        </button>
      ) : null}
      <Toaster />
    </TooltipProvider>
  )
}
