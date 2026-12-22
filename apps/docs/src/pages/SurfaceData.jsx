import { useState } from 'react'
import {
  Badge,
  BarChart,
  CalendarHeatmap,
  Card,
  DescriptionList,
  DiffViewer,
  FunnelChart,
  GanttChart,
  GaugeChart,
  Heatmap,
  InfiniteScroll,
  JsonViewer,
  KanbanBoard,
  LineChart,
  List,
  ListItem,
  LogViewer,
  Meter,
  OrgChart,
  Pagination,
  PermissionMatrix,
  PieChart,
  QrCode,
  RadarChart,
  ScatterChart,
  Sparkline,
  Stat,
  Table,
  TreeGrid,
  TreeView,
  VirtualList,
} from '@kryv/teal'
import { Folder, HardDrive } from 'lucide-react'

/** Data and charts for the surface scenes page, with the cases that break a layout. All data is made up. */

const noop = () => undefined
const long = 'Nightly backup of the photo library to the second house'
const names = ['Gateway', 'Photos', 'Backup', 'Search', 'Mail relay']
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const jobs = [
  { id: 'a', name: long, status: 'Failed', tone: 'danger', size: '1,204 GB' },
  { id: 'b', name: 'Thumbnails', status: 'Running', tone: 'info', size: '18 GB' },
  { id: 'c', name: 'Search index', status: 'Done', tone: 'success', size: '2 GB' },
]
/** @type {import('@kryv/teal').TableColumn<(typeof jobs)[number]>[]} */
const jobColumns = [
  { key: 'name', header: 'Job', sortable: true, cell: (row) => row.name },
  { key: 'status', header: 'Status', sortable: true, cell: (row) => <Badge variant={/** @type {'info'} */ (row.tone)}>{row.status}</Badge> },
  { key: 'size', header: 'Size', align: 'end', cell: (row) => row.size },
]

function SelectableTable() {
  const [keys, setKeys] = useState(['b'])
  return <Table caption="Jobs" columns={jobColumns} getRowKey={(row) => row.id} rows={jobs} selectable selectedKeys={keys} onSelectionChange={setKeys} sort={{ key: 'name', direction: 'asc' }} onSortChange={noop} />
}

const tree = [
  { id: 'home', label: 'Home', icon: <Folder />, children: [{ id: 'photos', label: 'Photos', children: [{ id: 'long', label: long }] }, { id: 'music', label: 'Music' }] },
  { id: 'attic', label: 'Attic', icon: <HardDrive /> },
]
const page = 'grid min-w-0 gap-5'

/** @type {Record<string, import('react').ReactNode>} */
export const data = {
  'data-tables': (
    <div className={page}>
      <SelectableTable />
      <Table caption="Empty jobs" columns={jobColumns} getRowKey={(row) => row.id} rows={[]} empty="No jobs yet" />
      <Table caption="Loading jobs" columns={jobColumns} getRowKey={(row) => row.id} rows={[]} loading density="compact" />
      <TreeGrid
        aria-label="Storage"
        defaultExpandedIds={['attic']}
        columns={[{ key: 'name', label: 'Name' }, { key: 'used', label: 'Used' }]}
        rows={[{ id: 'attic', name: 'Attic', used: '1.2 TB', children: [{ id: 'photos', name: long, used: '1.1 TB' }] }, { id: 'hall', name: 'Hall', used: '64 GB' }]}
      />
      <PermissionMatrix
        caption="Access"
        rowHeader="Person"
        columns={[{ id: 'photos', label: 'Photos' }, { id: 'yang', label: 'Yang' }]}
        rows={[{ id: 'robin', label: 'Robin Vale', cells: { photos: <Badge variant="success">Owner</Badge>, yang: 'Read' } }, { id: 'sam', label: 'Sam', cells: { photos: 'Read' } }]}
      />
    </div>
  ),
  'data-lists': (
    <div className="grid min-w-0 gap-5 md:grid-cols-2">
      <Card title="Drives" className="min-w-0">
        <List>
          <ListItem leading={<HardDrive aria-hidden="true" />} title="Attic" secondary="1.2 TB of 2 TB" trailing="60%" onClick={noop} />
          <ListItem leading={<HardDrive aria-hidden="true" />} title={long} secondary="Checked last night, no errors were found on it" trailing="8%" onClick={noop} />
          <ListItem title="Hall" />
        </List>
        <Pagination className="mt-4" page={5} pageCount={24} onPageChange={noop} />
      </Card>
      <Card title="Details" className="min-w-0">
        <DescriptionList items={[{ label: 'Owner', value: 'Robin Vale' }, { label: 'Path', value: '/srv/library/photos/2026/harbour-at-dawn-with-a-long-name' }, { label: 'Copies', value: '3' }]} />
      </Card>
      <Card title="Folders" className="min-w-0"><TreeView aria-label="Folders" items={tree} defaultExpandedIds={['home', 'photos']} selectedId="photos" /></Card>
      <Card title="Hours" className="min-w-0">
        <VirtualList label="Hours" height={150} itemHeight={32} items={Array.from({ length: 200 }, (_, index) => `Hour ${index + 1}`)} renderItem={(item) => <span className="text-sm">{item}</span>} />
        <InfiniteScroll loading><p className="m-0 text-sm">Older entries</p></InfiniteScroll>
        <InfiniteScroll hasMore={false} endMessage="You have seen every entry."><span /></InfiniteScroll>
      </Card>
    </div>
  ),
  'data-charts': (
    <div className="grid min-w-0 gap-5 lg:grid-cols-2">
      <Card title="Load per service" className="min-w-0"><BarChart label="Load per service" labels={days} series={names.map((name, index) => ({ name, data: days.map((_, day) => 12 + ((index * 7 + day * 5) % 30)) }))} /></Card>
      <Card title="Requests" className="min-w-0">
        <LineChart label="Requests" labels={days} renderTooltip={(point) => `${point.series.name}, ${point.label}: ${point.value}`} series={names.map((name, index) => ({ name, data: days.map((_, day) => 1200 * (index + 1) + ((index * 340 + day * 410) % 900)) }))} />
      </Card>
      <Card title="Longest jobs" className="min-w-0"><BarChart orientation="horizontal" showValues showLegend={false} label="Longest jobs" labels={[long, 'Thumbnails', 'Search index']} series={[{ name: 'Minutes', data: [184, 96, 22] }]} /></Card>
      <Card title="Growth" className="min-w-0"><LineChart type="area" stacked showPoints={false} label="Growth" labels={days} series={names.slice(0, 3).map((name, index) => ({ name, data: days.map((_, day) => 20 + index * 8 + day * 3) }))} /></Card>
      <Card title="Storage" className="min-w-0"><PieChart label="Storage" innerRadius={0.55} data={names.map((name, index) => ({ name, value: [44, 25, 16, 11, 4][index] }))} /></Card>
      <Card title="Latency" className="min-w-0"><ScatterChart aria-label="Latency by size" xAxisLabel="Payload (kB)" yAxisLabel="Latency (ms)" series={names.slice(0, 4).map((name, index) => ({ name, data: Array.from({ length: 6 }, (_, point) => ({ x: point * 22 + index * 5, y: 30 + point * 14 + index * 17 })) }))} /></Card>
    </div>
  ),
  'data-more-charts': (
    <div className="grid min-w-0 gap-5 lg:grid-cols-2">
      <Card title="Health" className="min-w-0"><RadarChart aria-label="Health" axes={['Uptime', 'Speed', 'Backups', 'Security', 'Cost']} max={10} series={[{ name: 'Gateway', values: [9, 7, 4, 8, 6] }, { name: 'Photos', values: [6, 9, 8, 5, 4] }]} /></Card>
      <Card title="Sign-up" className="min-w-0"><FunnelChart aria-label="Sign-up" stages={[{ name: 'Visited', value: 10000 }, { name: 'Signed up', value: 5200 }, { name: 'Added a photo', value: 1400 }, { name: 'Paid', value: 120 }]} /></Card>
      <Card title="Load" className="min-w-0">
        <div className="flex flex-wrap gap-4">
          <GaugeChart aria-label="Load" value={64} label="Load" thresholds={[{ upTo: 60 }, { upTo: 85 }, { upTo: 100 }]} />
          <GaugeChart aria-label="Queue" value={0} max={400} label="Queue" />
        </div>
        <div className="mt-5 grid gap-4">
          <Meter label="Storage used" value={42} low={60} high={85} optimum={10} formatValue={(value) => `${value}%`} />
          <Meter label="Memory" value={93} low={60} high={85} optimum={10} formatValue={(value) => `${value}%`} />
        </div>
      </Card>
      <Card title="By hour" className="min-w-0"><Heatmap aria-label="Load by hour" cellSize={34} columnLabels={['Morning', 'Midday', 'Afternoon', 'Evening']} rows={days.slice(0, 5).map((label, row) => ({ label, values: [4, 11, 18, 7].map((value) => value + row * 3) }))} /></Card>
      <Card title="This month" className="min-w-0">
        <Stat label="Requests" value="1,284,031" delta={{ direction: 'up', value: '12%' }} description="Since 1 December">
          <Sparkline aria-label="Requests" className="w-full" preserveAspectRatio="none" variant="area" data={[8, 12, 10, 18, 16, 24, 27]} />
        </Stat>
        <Stat className="mt-5" label="Open reports" value="14" delta={{ direction: 'flat', value: '0' }}><Sparkline aria-label="Open reports" variant="bar" data={[8, 12, 10, 18, 16, 24, 27]} /></Stat>
      </Card>
      <Card title="Year" className="min-w-0"><CalendarHeatmap aria-label="Activity" year={2026} data={Array.from({ length: 340 }, (_, day) => ({ date: new Date(Date.UTC(2026, 0, 1 + day)).toISOString().slice(0, 10), level: (day * 7) % 5 }))} /></Card>
      <div className="min-w-0 lg:col-span-2"><GanttChart label="Plan" today="2026-12-09" tasks={[{ id: 'a', label: 'Move the photos', start: '2026-12-01', end: '2026-12-08' }, { id: 'b', label: long, start: '2026-12-06', end: '2026-12-18' }, { id: 'c', label: 'Check', start: '2026-12-18', end: '2026-12-20' }]} /></div>
    </div>
  ),
  'data-viewers': (
    <div className="grid min-w-0 gap-5 lg:grid-cols-2">
      <div className="min-w-0 lg:col-span-2">
        <KanbanBoard label="Chores" defaultColumns={[{ id: 'todo', title: 'To do', cards: [{ id: '1', title: long, description: 'Before the end of the week' }, { id: '2', title: 'Renew certificates' }] }, { id: 'doing', title: 'Doing', cards: [{ id: '3', title: 'Clean up thumbnails' }] }, { id: 'done', title: 'Done', cards: [] }]} />
      </div>
      <LogViewer label="Backup log" search="photo" lines={[{ level: 'info', timestamp: '02:14:01', message: 'Copying the photo library' }, { level: 'warn', timestamp: '02:14:09', message: '/srv/library/photos/2026/12/harbour-at-dawn-with-a-rather-long-file-name.jpg took 8 s' }, { level: 'error', timestamp: '02:15:44', message: 'Connection lost' }, { level: 'debug', message: 'Retry in 30 s' }]} />
      <LogViewer label="Empty log" lines={[]} />
      <DiffViewer oldValue={'copies: 2\nkeep: 30 days\nnotify: robin'} newValue={'copies: 3\nkeep: 30 days\nnotify: robin, sam'} />
      <JsonViewer copyable defaultExpandedDepth={2} data={{ name: 'harbour', copies: 3, active: true, owner: null, paths: ['/srv/library', '/srv/music'] }} />
      <OrgChart className="min-w-0" root={{ id: 'a', name: 'Robin Vale', title: 'Keeper of the house', children: [{ id: 'b', name: 'Sam', title: 'Photos', children: [{ id: 'd', name: 'Kit' }, { id: 'e', name: 'Lou' }] }, { id: 'c', name: 'Alex', title: 'Backups' }] }} />
      <div><QrCode value="https://harbour.example" /></div>
    </div>
  ),
}
