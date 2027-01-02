import {
  ActivityFeed,
  BarChart,
  Calendar,
  CalendarHeatmap,
  ChartAxis,
  ChartContainer,
  ChartGrid,
  ChartLegend,
  CodeBlock,
  CommentThread,
  CurrencyInput,
  DescriptionList,
  DiffViewer,
  Editable,
  FileUpload,
  Fieldset,
  Form,
  FormErrorSummary,
  FunnelChart,
  GanttChart,
  GaugeChart,
  Heatmap,
  Input,
  InputAddon,
  InputGroup,
  JsonViewer,
  KanbanBoard,
  LineChart,
  List,
  ListItem,
  LogViewer,
  MarkdownView,
  MaskedInput,
  MentionInput,
  NumberInput,
  OrgChart,
  PasswordStrengthMeter,
  PhoneInput,
  PieChart,
  PinInput,
  QrCode,
  RadarChart,
  Rating,
  RichTextEditor,
  ScatterChart,
  Sparkline,
  Stat,
  Table,
  TagsInput,
  TimeAgo,
  Timeline,
  TimezoneSelect,
  TransferList,
  TreeGrid,
  TreeSelect,
  UploadProgress,
} from '@kryv/teal'

/** @typedef {{ name: string, role: string }} Person */
/** @type {import('@kryv/teal').TableColumn<Person>[]} */
const columns = [
  { key: 'name', header: 'Name', cell: (row) => row.name, sortable: true },
  { key: 'role', header: 'Role', cell: (row) => row.role, align: 'end' },
]
/** @type {Person[]} */
const rows = [{ name: 'Ada', role: 'Engineer' }, { name: 'Grace', role: 'Admiral' }]
const labels = ['Mon', 'Tue', 'Wed']
const series = [{ name: 'One', data: [1, 3, 2] }, { name: 'Two', data: [2, 1, 3] }]
/** @type {Array<'area' | 'line' | 'bar'>} */
const sparklines = ['area', 'line', 'bar']

/**
 * Data display, charts and the fields built for one kind of value.
 * @type {Record<string, (cls: (slot?: string) => string) => import('react').ReactNode>}
 */
export const data = {
  Table: (c) => (
    <>
      <Table caption="People" columns={[{ key: 'name', header: 'Name', cell: (row) => row.name, headerClassName: c('headerClassName'), cellClassName: c('cellClassName') }, ...columns.slice(1)]} rows={rows} getRowKey={(row) => row.name} className={c()} />
      <Table caption="Loading" columns={columns} rows={[]} getRowKey={(row) => row.name} loading className={c()} />
      <Table caption="Empty" columns={columns} rows={[]} getRowKey={(row) => row.name} className={c()} />
      <Table caption="Selectable" columns={columns} rows={rows} getRowKey={(row) => row.name} selectable density="compact" className={c()} />
    </>
  ),
  DescriptionList: (c) => (
    <>
      <DescriptionList items={[{ label: 'Name', value: 'Ada' }, { label: 'Role', value: 'Engineer' }]} className={c()} />
      <DescriptionList layout="stacked" items={[{ label: 'Name', value: 'Ada' }]} className={c()} />
    </>
  ),
  Stat: (c) => (
    <>
      <Stat label="Up" value="1,204" delta={{ direction: 'up', value: '+4%' }} className={c()} />
      <Stat label="Down" value="900" delta={{ direction: 'down', value: '-2%' }} className={c()} />
      <Stat label="Flat" value="5" delta={{ direction: 'flat', value: '0%' }} className={c()} />
    </>
  ),
  List: (c) => <List className={c()}><ListItem title="One" secondary="First" /><ListItem title="Two" /></List>,
  ListItem: (c) => <List><ListItem title="One" secondary="First" className={c()} /><ListItem title="Two" onClick={() => {}} className={c()} /></List>,
  Timeline: (c) => <Timeline items={[{ id: 'a', title: 'Created', timestamp: 'Mon', tone: 'success' }, { id: 'b', title: 'Failed', timestamp: 'Tue', tone: 'danger', description: 'Something' }]} className={c()} />,
  CodeBlock: (c) => <CodeBlock code={'const a = 1\nconst b = 2'} showLineNumbers className={c()} />,
  Sparkline: (c) => <>{sparklines.map((variant) => <Sparkline key={variant} variant={variant} aria-label={variant} data={[1, 3, 2, 5]} className={c()} />)}</>,
  ActivityFeed: (c) => <ActivityFeed items={[{ id: 'a', actor: 'Ada', action: 'uploaded a file', timestamp: new Date(2026, 0, 2) }]} className={c()} />,
  Calendar: (c) => <Calendar value={new Date(2026, 0, 15)} onSelect={() => {}} className={c()} />,
  CalendarHeatmap: (c) => <CalendarHeatmap aria-label="Activity" className={c()} />,
  BarChart: (c) => <BarChart label="Bars" labels={labels} series={series} className={c()} />,
  LineChart: (c) => <LineChart label="Lines" labels={labels} series={series} className={c()} />,
  PieChart: (c) => <PieChart label="Pie" data={[{ name: 'A', value: 3 }, { name: 'B', value: 2 }]} className={c()} />,
  RadarChart: (c) => <RadarChart aria-label="Radar" axes={['A', 'B', 'C']} series={[{ name: 'One', values: [1, 2, 3] }]} className={c()} />,
  ScatterChart: (c) => <ScatterChart aria-label="Scatter" series={[{ name: 'One', data: [{ x: 1, y: 2 }, { x: 2, y: 3 }] }]} className={c()} />,
  FunnelChart: (c) => <FunnelChart aria-label="Funnel" stages={[{ name: 'Visit', value: 10 }, { name: 'Buy', value: 3 }]} className={c()} />,
  GaugeChart: (c) => <GaugeChart aria-label="Gauge" value={40} className={c()} />,
  GanttChart: (c) => <GanttChart tasks={[{ id: 'a', label: 'Build', start: '2026-01-01', end: '2026-01-05' }]} className={c()} />,
  Heatmap: (c) => <Heatmap aria-label="Heat" columnLabels={['A', 'B']} rows={[{ label: 'One', values: [1, 2] }, { label: 'Two', values: [3, 4] }]} className={c()} />,
  ChartContainer: (c) => <ChartContainer label="Chart" showDataTable className={c()}><svg viewBox="0 0 10 10" /></ChartContainer>,
  ChartAxis: (c) => <svg viewBox="0 0 100 100"><ChartAxis orientation="x" start={0} end={100} offset={90} ticks={[{ position: 0, label: '0' }, { position: 100, label: '100' }]} className={c()} /></svg>,
  ChartGrid: (c) => <svg viewBox="0 0 100 100"><ChartGrid orientation="horizontal" start={0} end={100} positions={[25, 50, 75]} className={c()} /></svg>,
  ChartLegend: (c) => <ChartLegend items={[{ name: 'One', color: 'var(--teal-color-primary)' }, { name: 'Two', color: 'var(--teal-color-secondary)' }]} className={c()} />,
  CommentThread: (c) => <CommentThread comments={[{ id: 'a', author: 'Ada', body: 'Hello', replies: [{ id: 'b', author: 'Grace', body: 'Hi' }] }]} className={c()} />,
  DiffViewer: (c) => <DiffViewer oldValue={'a\nb'} newValue={'a\nc'} lineNumbers className={c()} />,
  JsonViewer: (c) => <JsonViewer data={{ a: 1, b: ['x', 'y'], c: { d: null } }} className={c()} />,
  KanbanBoard: (c) => <KanbanBoard label="Board" defaultColumns={[{ id: 'todo', title: 'To do', cards: [{ id: '1', title: 'Write', description: 'Draft' }] }, { id: 'done', title: 'Done', cards: [] }]} className={c()} />,
  LogViewer: (c) => <LogViewer lines={[{ id: 1, level: 'info', message: 'Started', timestamp: '10:00' }, { id: 2, level: 'error', message: 'Failed', timestamp: '10:01' }]} className={c()} />,
  MarkdownView: (c) => <MarkdownView content={'# Title\n\nSome **bold** text and a [link](https://example.com).\n\n- one\n- two'} className={c()} />,
  OrgChart: (c) => <OrgChart root={{ id: 'a', name: 'Ada', title: 'Lead', children: [{ id: 'b', name: 'Grace' }] }} className={c()} />,
  QrCode: (c) => <QrCode value="https://example.com" className={c()} />,
  TreeGrid: (c) => (
    <TreeGrid
      aria-label="Tree"
      columns={[{ key: 'name', label: 'Name' }, { key: 'size', label: 'Size' }]}
      defaultExpandedIds={['a']}
      rows={[{ id: 'a', cells: { name: 'Folder', size: '1' }, children: [{ id: 'b', cells: { name: 'File', size: '2' } }] }]}
      className={c()}
    />
  ),
  TimeAgo: (c) => <TimeAgo date={new Date(2026, 0, 1)} className={c()} />,
  UploadProgress: (c) => <UploadProgress fileName="photo.jpg" progress={40} className={c()} />,
  NumberInput: (c) => <><NumberInput label="Count" defaultValue={3} className={c()} /><NumberInput label="Disabled" disabled className={c()} /></>,
  PinInput: (c) => <><PinInput label="Code" length={4} className={c()} /><PinInput label="Disabled" length={4} disabled className={c()} /></>,
  TagsInput: (c) => <TagsInput aria-label="Tags" value={['one', 'two']} onChange={() => {}} className={c()} />,
  InputGroup: (c) => <InputGroup className={c()}><InputAddon position="leading">$</InputAddon><Input aria-label="Amount" /></InputGroup>,
  InputAddon: (c) => <InputGroup><InputAddon position="leading" className={c()}>$</InputAddon><Input aria-label="Amount" /><InputAddon position="trailing" className={c()}>.00</InputAddon></InputGroup>,
  Editable: (c) => <Editable label="Title" defaultValue="Editable" className={c()} />,
  FileUpload: (c) => <><FileUpload label="Files" className={c()} /><FileUpload label="Disabled" disabled className={c()} /></>,
  Rating: (c) => <><Rating label="Rating" defaultValue={3} className={c()} /><Rating label="Read only" readOnly defaultValue={2} className={c()} /></>,
  CurrencyInput: (c) => <CurrencyInput aria-label="Amount" className={c()} />,
  MaskedInput: (c) => <MaskedInput aria-label="Mask" mask="(###) ###-####" className={c()} />,
  MentionInput: (c) => <MentionInput aria-label="Mention" options={[{ value: 'ada', label: 'Ada' }]} className={c()} />,
  PasswordStrengthMeter: (c) => <PasswordStrengthMeter password="correct horse" showLabel className={c()} />,
  PhoneInput: (c) => <PhoneInput aria-label="Phone" className={c()} />,
  RichTextEditor: (c) => <RichTextEditor aria-label="Editor" className={c()} />,
  TimezoneSelect: (c) => <TimezoneSelect aria-label="Zone" className={c()} />,
  TransferList: (c) => <TransferList options={[{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }]} className={c()} />,
  TreeSelect: (c) => <TreeSelect aria-label="Tree" options={[{ value: 'a', label: 'Folder', children: [{ value: 'b', label: 'File' }] }]} className={c()} />,
  Fieldset: (c) => <><Fieldset legend="Group" className={c()}>Fields</Fieldset><Fieldset legend="Disabled" disabled className={c()}>Fields</Fieldset></>,
  Form: (c) => <Form className={c()}>Fields</Form>,
  FormErrorSummary: (c) => <FormErrorSummary errors={[{ fieldId: 'name', label: 'Name', message: 'Required' }]} className={c()} />,
}
