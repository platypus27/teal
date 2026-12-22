import {
  Accordion,
  ActivityFeed,
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Carousel,
  Chip,
  CodeBlock,
  Collapse,
  CommentThread,
  CountdownTimer,
  EmptyState,
  ErrorBoundary,
  ExpandableCard,
  HealthIndicator,
  HighlightText,
  Kbd,
  LauncherCard,
  LazyImage,
  Link,
  LoadingBar,
  LoadingState,
  MarkdownView,
  Marquee,
  NetworkStatus,
  NotificationItem,
  NumberTicker,
  PageHeader,
  Progress,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  SaveStatus,
  ScrollArea,
  ScrollShadow,
  Separator,
  Skeleton,
  Spinner,
  StatusDot,
  StepUpNotice,
  Steps,
  TimeAgo,
  Timeline,
  TruncatedText,
  UploadProgress,
  VoxelMotif,
} from '@kryv/teal'
import { Camera, HardDrive } from 'lucide-react'

// Feedback and other content for the browser tests: every component in the
// states that change its look. Synthetic data only.

const noop = () => {}
const long = 'Nightly backup of the photo library to the second house, with every album and its edits'
const word = 'harbour-at-dawn-with-a-rather-long-file-name-that-never-breaks.jpg'
const at = '2026-12-22T09:30:00Z'
const time = () => '22 Dec, 09:30'
/** @type {('neutral' | 'info' | 'success' | 'warning' | 'danger')[]} */
const variants = ['neutral', 'info', 'success', 'warning', 'danger']
/** @type {import('@kryv/teal').HealthIndicatorStatus[]} */
const healthStates = ['healthy', 'degraded', 'down', 'stale', 'unknown', 'loading']
/** @type {import('@kryv/teal').TimelineTone[]} */
const tones = ['neutral', 'primary', 'success', 'warning', 'danger']
const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><rect width="320" height="180" fill="#5b8f86"/><circle cx="230" cy="60" r="28" fill="#f3d9b1"/><path d="M0 180V130L90 70L170 140L240 100L320 150V180Z" fill="#1f4d46"/></svg>')}`

/** @returns {import('react').ReactNode} */
function Broken() {
  throw new Error('Synthetic failure')
}

export const content = {
  'content-feedback': (
    <div className="grid grid-cols-1 min-w-0 gap-5 lg:grid-cols-2">
      <div className="grid grid-cols-1 min-w-0 content-start gap-3">
        <Alert variant="success" title="Backup finished">All 1,204 photos are safe.</Alert>
        <Alert variant="danger" title={long} onDismiss={noop} action={<Button size="sm">Retry</Button>}>{word}</Alert>
        <Alert>A note without a title.</Alert>
        {variants.map((variant) => <Alert key={variant} appearance="banner" variant={variant} title={`Banner, ${variant}`} onDismiss={noop} />)}
        {variants.map((variant) => <Alert key={variant} appearance="callout" variant={variant} title={`Callout, ${variant}`}>Stays in the text.</Alert>)}
        <StepUpNotice title="Confirm it is you" action={<Button size="sm">Verify</Button>} onDismiss={noop}>This change needs a fresh sign-in.</StepUpNotice>
      </div>
      <div className="grid grid-cols-1 min-w-0 content-start gap-3">
        <NotificationItem title={long} href="#a" appLabel="Photos" timestamp="2 hours ago" severity="warning" onMute={noop} onArchive={noop} />
        <NotificationItem read title="Import finished" href="#b" appLabel="Photos" timestamp="just now" severity="success" />
        <UploadProgress fileName={word} size={4500000} progress={62} onCancel={noop} />
        <UploadProgress fileName="done.pdf" progress={100} />
        <Card title="Status">
          <div className="grid grid-cols-1 gap-4">
            <div className="flex flex-wrap gap-2">{variants.map((variant) => <Badge key={variant} variant={variant}>{variant}</Badge>)}</div>
            <div className="flex flex-wrap gap-2">
              <Chip label="Plain" /><Chip label="Selected" selected /><Chip label="Removable" onRemove={noop} /><Chip label="Locked" disabled onRemove={noop} />
            </div>
            <div className="flex flex-wrap items-center gap-4">{variants.map((variant) => <StatusDot key={variant} variant={variant} label={variant} />)}<StatusDot pulse label="Live" /></div>
            <div className="flex flex-wrap gap-3">{healthStates.map((status) => <HealthIndicator key={status} status={status} />)}</div>
            <div className="flex flex-wrap gap-4"><SaveStatus status="saved" /><SaveStatus status="saving" /><SaveStatus status="error" /><NetworkStatus /></div>
            <div className="flex items-center gap-4"><Spinner size="sm" /><Spinner /><Progress shape="circle" label="Import" value={64} /><Progress shape="circle" label="Waiting" /></div>
            <Progress label="Copy" value={36} />
            <LoadingBar className="relative" label="Page" value={65} />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </Card>
        <LoadingState className="min-h-32" />
        <EmptyState title="No reports" description="Create a report to begin." action={<Button size="sm">Create report</Button>} />
        <EmptyState status="error" title="Something went wrong" description="The server did not answer." />
        <ErrorBoundary fallback={<Alert variant="danger" title="This part failed to load" />}><Broken /></ErrorBoundary>
      </div>
    </div>
  ),
  'content-cards': (
    <div className="grid grid-cols-1 min-w-0 gap-5">
      <PageHeader title="House settings" subtitle="Rooms, people and backups" actions={<><Button variant="secondary">Cancel</Button><Button>Save</Button></>} />
      <Breadcrumb items={['Home', 'Photos', 'Harbour'].map((label) => ({ label, href: '#c' }))} />
      <Breadcrumb items={['Home', 'Photos', '2024', '2025', '2026', 'Harbour'].map((label) => ({ label, href: '#d' }))} />
      <Steps current={1} onStepClick={noop} steps={[{ label: 'Account', description: 'Basic details' }, { label: 'House', description: 'Name and place' }, { label: 'People' }, { label: 'Review' }]} />
      <div className="grid grid-cols-1 min-w-0 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <Card className="min-w-0"><CardHeader><CardTitle>Backups</CardTitle><Badge variant="success">Ready</Badge></CardHeader><CardContent>All photos are safe.</CardContent><CardFooter><Button size="sm">Open</Button></CardFooter></Card>
        <Card className="min-w-0" title={long} actions={<Button size="sm" variant="secondary">Manage</Button>}>A long title keeps its action in view.</Card>
        <Card as="button" type="button" title="A card that acts" onClick={noop}>The whole card is a button.</Card>
        <LauncherCard href="#e" icon={<Camera aria-hidden="true" />} label="Photos" description="Albums and sharing" status={<Badge variant="success">Healthy</Badge>} />
        <LauncherCard href="#f" label="Home" media={<VoxelMotif motif="home" size={72} />} description="Sign-in and settings" />
        <LauncherCard disabled href="#g" icon={<HardDrive aria-hidden="true" />} label="Attic" description="Not reachable" />
        <ExpandableCard title="Release notes" defaultExpanded><p className="m-0 text-sm">Calmer cards, clearer charts.</p></ExpandableCard>
        <ExpandableCard title={long}>Hidden</ExpandableCard>
        <Card className="min-w-0" title="People">
          <div className="grid grid-cols-1 gap-4">
            <div className="flex items-center gap-3"><Avatar size="sm" name="Robin Vale" /><Avatar name="Sam Winter" /><Avatar size="lg" name="Alex" /><Avatar /><Avatar name="Kit" src={picture} /></div>
            <AvatarGroup names={['Robin Vale', 'Sam Winter', 'Wim Moor', 'Alex Moss', 'Kit', 'Lou']} />
            <AvatarGroup size="sm" max={3} names={['Robin Vale', 'Sam Winter', 'Wim Moor', 'Alex Moss']} />
          </div>
        </Card>
      </div>
      <div className="grid grid-cols-1 min-w-0 gap-5 md:grid-cols-2">
        <Accordion defaultValue="a" items={[{ value: 'a', title: 'Sign-in messages', content: 'A message when a new device signs in.' }, { value: 'b', title: long, content: 'Hidden' }, { value: 'c', title: 'Recovery keys', content: 'Hidden', disabled: true }]} />
        <Card className="min-w-0" title="History">
          <Timeline items={tones.map((tone) => ({ id: tone, tone, title: tone === 'warning' ? word : `Event, ${tone}`, description: 'What happened', timestamp: '09:30' }))} />
        </Card>
        <Card className="min-w-0" title="Activity">
          <ActivityFeed groupByDay formatDay={() => 'Tuesday'} formatTime={time} items={[{ id: 'a', actor: 'Robin Vale', action: 'added 12 photos', timestamp: at }, { id: 'b', actor: 'Sam', action: `renamed ${word}`, timestamp: at }]} />
          <ActivityFeed label="Empty activity" items={[]} />
        </Card>
        <Card className="min-w-0" title="Comments">
          <CommentThread formatTime={time} onReply={noop} comments={[{ id: 'a', author: 'Robin Vale', body: long, timestamp: at, replies: [{ id: 'b', author: 'Sam', body: word, timestamp: at, replies: [{ id: 'c', author: 'Alex', body: 'Agreed.', timestamp: at }] }] }]} />
        </Card>
      </div>
    </div>
  ),
  'content-text': (
    <div className="grid grid-cols-1 min-w-0 gap-5 lg:grid-cols-2">
      <CodeBlock className="min-w-0" language="tsx" showLineNumbers code={`import { Button } from '@kryv/teal'\n\nexport function Save() {\n  return <Button variant="primary">Save every change in this house</Button>\n}`} />
      <CodeBlock className="min-w-0" language="bash" code="npm install @kryv/teal" />
      <Card className="min-w-0" title="Notes">
        <MarkdownView content={`## Release\n\nWith **bold**, *slanted* and \`inline\` text, and a [guide](https://harbour.example).\n\n- First\n- Second\n\n> Keep the API as it is.\n\n\`\`\`\nconst answer = 'a line of code that is longer than a phone is wide'\n\`\`\`\n\n---\n\n${word}`} />
      </Card>
      <Card className="min-w-0" title="Words">
        <div className="grid grid-cols-1 min-w-0 gap-4 text-sm">
          <span>Press <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>, or read <Link href="#h">the guide</Link> and <Link external variant="standalone" href="https://harbour.example">the site</Link>.</span>
          <HighlightText text="The harbour at dawn, seen from the harbour wall" query="harbour" />
          <TruncatedText text={`${long}. ${long}.`} />
          <span><TimeAgo date={Date.now() - 300000} /> · <CountdownTimer targetDate={Date.now() + 3600000}>{() => '01:00:00'}</CountdownTimer> · <NumberTicker startValue={1284} value={1284} /></span>
          <Separator />
          <span className="flex h-5 items-center gap-3">Draft<Separator orientation="vertical" />2 editors</span>
          <Collapse open><p className="m-0">An open part.</p></Collapse>
        </div>
      </Card>
      <Carousel className="min-w-0" label="Albums">
        {['Harbour', 'Garden', 'Attic'].map((name) => <Card key={name} className="grid h-40 place-items-center text-sm shadow-none font-semibold">{name}</Card>)}
      </Carousel>
      <div className="grid grid-cols-1 min-w-0 content-start gap-4">
        <Marquee className="min-w-0 text-sm"><StatusDot variant="success" label="All systems work" /><StatusDot variant="info" label="Update tonight" /><Link href="#i">Read more about the update</Link></Marquee>
        <div className="flex flex-wrap gap-3"><LazyImage alt="A harbour" src={picture} width={160} height={90} className="rounded-xl" /><LazyImage alt="Still loading" src="data:," width={160} height={90} className="rounded-xl" /></div>
      </div>
      <Card className="min-w-0" title="Panes">
        <div className="h-40">
          <ResizablePanelGroup>
            <ResizablePanel defaultSize={35}><p className="m-0 p-3 text-sm">Rooms</p></ResizablePanel>
            <ResizableHandle aria-label="Resize rooms" />
            <ResizablePanel defaultSize={65}><p className="m-0 p-3 text-sm">What is in the room</p></ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </Card>
      <Card className="min-w-0" title="Scrolling">
        <div className="grid grid-cols-2 gap-5 text-sm">
          <ScrollArea maxHeight={140}>{Array.from({ length: 12 }, (_, index) => <p key={index} className="m-0 py-1">Room {index + 1}</p>)}</ScrollArea>
          <ScrollShadow className="max-h-36">{Array.from({ length: 12 }, (_, index) => <p key={index} className="m-0 py-1">Message {index + 1}</p>)}</ScrollShadow>
        </div>
      </Card>
    </div>
  ),
}
