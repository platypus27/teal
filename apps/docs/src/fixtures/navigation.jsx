import {
  Accordion,
  ActionBar,
  AnchorNav,
  AppShell,
  AppShellFooter,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
  BottomNav,
  BottomNavItem,
  Breadcrumb,
  BulkActionBar,
  Button,
  Carousel,
  CarouselSlide,
  Collapse,
  Dock,
  DockItem,
  EcosystemRail,
  EcosystemShell,
  ExpandableCard,
  FloatingToolbar,
  HealthIndicator,
  LauncherCard,
  NavRail,
  NavRailItem,
  NotificationItem,
  Pagination,
  PermissionMatrix,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  ScrollArea,
  SettingsShell,
  Sidebar,
  SidebarCollapseButton,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarItem,
  SidebarSection,
  SkipLink,
  Steps,
  StepUpNotice,
  SubNav,
  SubNavItem,
  Tabs,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  TopBar,
  TopBarActions,
  TopBarBrand,
  TopBarSearch,
  TreeView,
  VoxelMotif,
} from '@kryv/teal'

const icon = <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" />
/** @type {import('@kryv/teal').EcosystemRailDestination[]} */
const destinations = [
  { id: 'yang', href: '#yang', label: 'Yang', icon, status: 'degraded' },
  { id: 'photos', href: '#photos', label: 'Photos', icon, status: 'healthy', current: true },
]
const home = { href: '#home', label: 'Home', icon }

/** @type {Array<'full' | 'rail'>} */
const sidebarModes = ['full', 'rail']
/** @type {Array<'loading' | 'healthy' | 'degraded' | 'down' | 'stale' | 'unknown'>} */
const healthStates = ['loading', 'healthy', 'degraded', 'down', 'stale', 'unknown']
/** @type {Array<'home' | 'photos-tree' | 'photos-windmill' | 'yang' | 'trict' | 'twinkle'>} */
const motifs = ['home', 'photos-tree', 'photos-windmill', 'yang', 'trict', 'twinkle']

/**
 * Navigation, shells and disclosure.
 * @type {Record<string, (cls: (slot?: string) => string) => import('react').ReactNode>}
 */
export const navigation = {
  Tabs: (c) => (
    <Tabs
      aria-label="Sections"
      defaultValue="a"
      className={c()}
      items={[
        { value: 'a', label: 'One', content: <p>One</p> },
        { value: 'b', label: 'Two', content: <p>Two</p> },
        { value: 'c', label: 'Three', disabled: true, content: <p>Three</p> },
      ]}
    />
  ),
  Breadcrumb: (c) => <Breadcrumb items={[{ label: 'Home', href: '#home' }, { label: 'Library', href: '#library' }, { label: 'Item' }]} className={c()} />,
  Pagination: (c) => (
    <>
      <Pagination page={1} pageCount={9} onPageChange={() => {}} className={c()} />
      <Pagination page={5} pageCount={9} onPageChange={() => {}} className={c()} />
    </>
  ),
  Accordion: (c) => (
    <Accordion
      defaultValue="a"
      items={[
        { value: 'a', title: 'Open', content: 'Content' },
        { value: 'b', title: 'Closed', content: 'Content' },
        { value: 'c', title: 'Disabled', disabled: true, content: 'Content' },
      ]}
      className={c()}
    />
  ),
  Steps: (c) => <Steps current={1} steps={[{ label: 'One', description: 'Done' }, { label: 'Two' }, { label: 'Three' }]} onStepClick={() => {}} className={c()} />,
  TreeView: (c) => (
    <TreeView
      aria-label="Files"
      defaultExpandedIds={['a']}
      selectedId="a1"
      items={[{ id: 'a', label: 'Folder', children: [{ id: 'a1', label: 'File' }, { id: 'a2', label: 'Other' }] }, { id: 'b', label: 'Second' }]}
      className={c()}
    />
  ),
  TopBar: (c) => <TopBar className={c()}>Bar</TopBar>,
  TopBarBrand: (c) => <TopBar><TopBarBrand className={c()}>Teal</TopBarBrand></TopBar>,
  TopBarSearch: (c) => <TopBar><TopBarSearch className={c()}>Search</TopBarSearch></TopBar>,
  TopBarActions: (c) => <TopBar><TopBarActions className={c()}>Actions</TopBarActions></TopBar>,
  Sidebar: (c) => (
    <>
      {sidebarModes.map((mode) => (
        <Sidebar key={mode} aria-label={mode} mode={mode} className={c()}>
          <SidebarItem href="#a" active icon={icon}>Active</SidebarItem>
          <SidebarItem href="#b" icon={icon}>Plain</SidebarItem>
        </Sidebar>
      ))}
    </>
  ),
  SidebarHeader: (c) => <Sidebar aria-label="Side"><SidebarHeader className={c()}>Header</SidebarHeader></Sidebar>,
  SidebarContent: (c) => <Sidebar aria-label="Side"><SidebarContent className={c()}>Content</SidebarContent></Sidebar>,
  SidebarFooter: (c) => <Sidebar aria-label="Side"><SidebarFooter className={c()}>Footer</SidebarFooter></Sidebar>,
  SidebarSection: (c) => <Sidebar aria-label="Side"><SidebarSection label="Section" className={c()}><SidebarItem href="#a" icon={icon}>Item</SidebarItem></SidebarSection></Sidebar>,
  SidebarItem: (c) => (
    <Sidebar aria-label="Side">
      <SidebarItem href="#a" active icon={icon} className={c()}>Active</SidebarItem>
      <SidebarItem href="#b" icon={icon} className={c()}>Plain</SidebarItem>
    </Sidebar>
  ),
  SidebarCollapseButton: (c) => <Sidebar aria-label="Side"><SidebarCollapseButton className={c()} /></Sidebar>,
  NavRail: (c) => <NavRail className={c()}><NavRailItem label="Home" icon={icon} active /><NavRailItem label="More" icon={icon} /></NavRail>,
  NavRailItem: (c) => (
    <NavRail>
      <NavRailItem label="Active" icon={icon} active className={c()} />
      <NavRailItem label="Plain" icon={icon} className={c()} />
      <NavRailItem label="Badge" icon={icon} badge className={c()} />
    </NavRail>
  ),
  BottomNav: (c) => <BottomNav aria-label="Main" className={c()}><BottomNavItem href="#a" label="One" icon={icon} active /><BottomNavItem href="#b" label="Two" icon={icon} /></BottomNav>,
  BottomNavItem: (c) => (
    <BottomNav aria-label="Main">
      <BottomNavItem href="#a" label="Active" icon={icon} active className={c()} />
      <BottomNavItem href="#b" label="Plain" icon={icon} className={c()} />
    </BottomNav>
  ),
  Dock: (c) => <Dock aria-label="Dock" className={c()}><DockItem label="One" icon={icon} active /><DockItem label="Two" icon={icon} /></Dock>,
  DockItem: (c) => (
    <Dock aria-label="Dock">
      <DockItem label="Active" icon={icon} active className={c()} />
      <DockItem label="Plain" icon={icon} className={c()} />
      <DockItem label="Disabled" icon={icon} disabled className={c()} />
    </Dock>
  ),
  SubNav: (c) => <SubNav aria-label="Sub" className={c()}><SubNavItem href="#a" active>One</SubNavItem><SubNavItem href="#b">Two</SubNavItem></SubNav>,
  SubNavItem: (c) => (
    <SubNav aria-label="Sub">
      <SubNavItem href="#a" active className={c()}>Active</SubNavItem>
      <SubNavItem href="#b" className={c()}>Plain</SubNavItem>
    </SubNav>
  ),
  AnchorNav: (c) => <AnchorNav items={[{ id: 'one', label: 'One', children: [{ id: 'one-a', label: 'One A' }] }, { id: 'two', label: 'Two' }]} className={c()} />,
  SkipLink: (c) => <SkipLink href="#main" className={c()}>Skip to content</SkipLink>,
  AppShell: (c) => (
    <AppShell className={c()}>
      <AppShellHeader>Header</AppShellHeader>
      <AppShellSidebar>Sidebar</AppShellSidebar>
      <AppShellMain>Main</AppShellMain>
      <AppShellFooter>Footer</AppShellFooter>
    </AppShell>
  ),
  AppShellHeader: (c) => <AppShell><AppShellHeader className={c()}>Header</AppShellHeader></AppShell>,
  AppShellSidebar: (c) => <AppShell><AppShellSidebar className={c()}>Sidebar</AppShellSidebar></AppShell>,
  AppShellMain: (c) => <AppShell><AppShellMain className={c()}>Main</AppShellMain></AppShell>,
  AppShellFooter: (c) => <AppShell><AppShellFooter className={c()}>Footer</AppShellFooter></AppShell>,
  EcosystemRail: (c) => (
    <>
      {sidebarModes.map((mode) => (
        <EcosystemRail key={mode} mode={mode} home={home} destinations={destinations} footer={<Button>Account</Button>} className={c()} />
      ))}
    </>
  ),
  EcosystemShell: (c) => (
    <EcosystemShell home={home} destinations={destinations} user={{ name: 'Ada Lovelace' }} className={c()}>
      <p>Content</p>
    </EcosystemShell>
  ),
  SettingsShell: (c) => (
    <SettingsShell
      title="Settings"
      description="Everything"
      sections={[{ label: 'Account', items: [{ id: 'profile', label: 'Profile', current: true, href: '#profile' }, { id: 'security', label: 'Security', href: '#security' }] }]}
      className={c()}
    >
      <p>Content</p>
    </SettingsShell>
  ),
  LauncherCard: (c) => (
    <>
      <LauncherCard href="#a" label="Photos" description="Your pictures" status="Healthy" icon={icon} className={c()} />
      <LauncherCard href="#b" label="Disabled" disabled className={c()} />
    </>
  ),
  VoxelMotif: (c) => <>{motifs.map((motif) => <VoxelMotif key={motif} motif={motif} className={c()} />)}</>,
  PermissionMatrix: (c) => (
    <PermissionMatrix
      caption="Permissions"
      columns={[{ id: 'read', label: 'Read' }, { id: 'write', label: 'Write' }]}
      rows={[{ id: 'a', label: 'Admins', cells: { read: 'Yes', write: 'Yes' } }, { id: 'b', label: 'Guests', cells: { read: 'Yes' } }]}
      className={c()}
    />
  ),
  NotificationItem: (c) => (
    <>
      <NotificationItem appLabel="Home" href="#a" title="Backup finished" timestamp="2m" severity="success" className={c()} />
      <NotificationItem appLabel="Photos" href="#b" title="Read" timestamp="1h" read className={c()} />
      <NotificationItem appLabel="Yang" href="#c" title="Failed" timestamp="1d" severity="danger" className={c()} />
    </>
  ),
  HealthIndicator: (c) => <>{healthStates.map((status) => <HealthIndicator key={status} status={status} className={c()} />)}</>,
  StepUpNotice: (c) => <StepUpNotice title="Confirm it is you" className={c()}>Enter your password</StepUpNotice>,
  Toolbar: (c) => <Toolbar aria-label="Tools" className={c()}><Button>One</Button><Button>Two</Button></Toolbar>,
  ToolbarGroup: (c) => <Toolbar aria-label="Tools"><ToolbarGroup className={c()}><Button>One</Button></ToolbarGroup></Toolbar>,
  ToolbarSeparator: (c) => <Toolbar aria-label="Tools"><Button>One</Button><ToolbarSeparator className={c()} /><Button>Two</Button></Toolbar>,
  ActionBar: (c) => <ActionBar label="Actions" className={c()}><Button>Save</Button></ActionBar>,
  BulkActionBar: (c) => <BulkActionBar count={3} className={c()}><Button>Delete</Button></BulkActionBar>,
  FloatingToolbar: (c) => <FloatingToolbar open aria-label="Selection" className={c()}><Button>Bold</Button></FloatingToolbar>,
  Carousel: (c) => <Carousel label="Slides" className={c()}><CarouselSlide>One</CarouselSlide><CarouselSlide>Two</CarouselSlide></Carousel>,
  CarouselSlide: (c) => <Carousel label="Slides"><CarouselSlide className={c()}>One</CarouselSlide><CarouselSlide className={c()}>Two</CarouselSlide></Carousel>,
  ResizablePanelGroup: (c) => (
    <ResizablePanelGroup direction="horizontal" className={c()}>
      <ResizablePanel>One</ResizablePanel>
      <ResizableHandle />
      <ResizablePanel>Two</ResizablePanel>
    </ResizablePanelGroup>
  ),
  ResizablePanel: (c) => (
    <ResizablePanelGroup direction="horizontal">
      <ResizablePanel className={c()}>One</ResizablePanel>
      <ResizableHandle />
      <ResizablePanel className={c()}>Two</ResizablePanel>
    </ResizablePanelGroup>
  ),
  ResizableHandle: (c) => (
    <>
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel>One</ResizablePanel>
        <ResizableHandle className={c()} />
        <ResizablePanel>Two</ResizablePanel>
      </ResizablePanelGroup>
      <ResizablePanelGroup direction="vertical">
        <ResizablePanel>One</ResizablePanel>
        <ResizableHandle disabled className={c()} />
        <ResizablePanel>Two</ResizablePanel>
      </ResizablePanelGroup>
    </>
  ),
  ScrollArea: (c) => <ScrollArea className={c()}><div style={{ height: 400, width: 600 }}>Tall</div></ScrollArea>,
  Collapse: (c) => (
    <>
      <Collapse open className={c()}>Open</Collapse>
      <Collapse className={c()}>Closed</Collapse>
    </>
  ),
  ExpandableCard: (c) => (
    <>
      <ExpandableCard title="Expanded" defaultExpanded className={c()}>Body</ExpandableCard>
      <ExpandableCard title="Collapsed" className={c()}>Body</ExpandableCard>
    </>
  ),
}
