import { render, screen, within } from '@testing-library/react'
import { BarChart } from '../src/BarChart'
import { FunnelChart } from '../src/FunnelChart'
import { GaugeChart } from '../src/GaugeChart'
import { Heatmap } from '../src/Heatmap'
import { LineChart } from '../src/LineChart'
import { PieChart } from '../src/PieChart'
import { QrCode } from '../src/QrCode'
import { RadarChart } from '../src/RadarChart'
import { ScatterChart } from '../src/ScatterChart'
import { coverTicks, fitText, seriesDash, spreadTicks } from '../src/chart-marks'

const names = ['Gateway', 'Photos', 'Backup', 'Search', 'Mail']
const series = names.map((name, index) => ({ name, data: [index + 1, index + 3] }))

/** What a mark looks like without its colour. */
const shapeOf = (mark: Element | null | undefined) => (mark?.tagName === 'path' ? mark.getAttribute('d')?.replace(/[-\d.,]+/g, '#') : mark?.tagName)

describe('charts never rely on colour alone (WCAG 1.4.1)', () => {
  it('gives each line its own marker, in the plot and in the legend', () => {
    render(<LineChart label="Load" labels={['Mon', 'Tue']} series={series} />)
    const inPlot = names.map((name, index) => shapeOf(screen.getByLabelText(`${name}, Mon: ${index + 1}`)))
    expect(new Set(inPlot).size).toBe(5)
    const entries = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(entries.map((entry) => shapeOf(entry.querySelector('svg')?.lastElementChild))).toEqual(inPlot)
  })

  it('gives each line its own dash when it has no markers', () => {
    const { container } = render(<LineChart label="Load" labels={['Mon', 'Tue']} series={series} showPoints={false} />)
    const dashes = Array.from(container.querySelectorAll('polyline'), (line) => line.getAttribute('stroke-dasharray'))
    expect(new Set(dashes).size).toBe(5)
  })

  it('gives each filled series its own texture, and no two charts share one', () => {
    const { container } = render(
      <>
        <BarChart label="Bars" labels={['Mon', 'Tue']} series={series} />
        <PieChart label="Pie" data={names.map((name, index) => ({ name, value: index + 1 }))} />
      </>,
    )
    const ids = Array.from(container.querySelectorAll('pattern'), (pattern) => pattern.id)
    expect(ids).toHaveLength(8)
    expect(new Set(ids).size).toBe(8)
    for (const id of ids) expect(container.querySelector(`[role="img"] [fill="url(#${id})"]`)).toBeInTheDocument()
    for (const list of screen.getAllByRole('list')) expect(list.querySelectorAll('[fill^="url(#"]')).toHaveLength(4)
  })

  it('gives a repeated colour another look', () => {
    expect(seriesDash(5)).not.toBe(seriesDash(0))
  })

  it.each([
    ['ScatterChart', <ScatterChart key="s" aria-label="Load" series={names.map((name, i) => ({ name, data: [{ x: i, y: i }] }))} />],
    ['RadarChart', <RadarChart key="r" aria-label="Load" axes={['a', 'b', 'c']} series={names.map((name, i) => ({ name, values: [i, 1, 2] }))} />],
  ])('%s names its series in a legend', (_name, chart) => {
    render(chart)
    expect(within(screen.getByRole('list')).getAllByRole('listitem').map((item) => item.textContent)).toEqual(names)
  })

  it('prints the values of a heatmap in cells that have room', () => {
    render(<Heatmap aria-label="Load" columnLabels={['Mon', 'Tue']} rows={[{ label: 'Gateway', values: [2, 123456] }]} />)
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.queryByText('123456')).not.toBeInTheDocument()
  })
})

describe('charts stay readable', () => {
  it('never draws a gauge arc the long way round', () => {
    const { container } = render(<GaugeChart aria-label="Load" value={64} thresholds={[{ upTo: 60 }, { upTo: 100 }]} />)
    for (const path of container.querySelectorAll('path')) expect(path.getAttribute('d')).toMatch(/A [\d.]+ [\d.]+ 0 0 1/)
  })

  it('keeps a funnel label whole when there is room beside its band', () => {
    render(<FunnelChart aria-label="Sign-up" width={360} stages={[{ name: 'Visited', value: 10000 }, { name: 'Signed up', value: 3200 }]} />)
    expect(screen.getByText('Signed up · 3200')).toBeInTheDocument()
  })

  it('ends an axis on a round value past the data, so that no mark leaves the plot', () => {
    expect(coverTicks([0, 20, 40], 0, 41)).toEqual([0, 20, 40, 60])
    expect(coverTicks([-0.2, 0, 0.2], -0.3, 0.2)).toEqual([-0.4, -0.2, 0, 0.2])
    expect(coverTicks([0, 20, 40], 0, 40)).toEqual([0, 20, 40])
    const { container } = render(<ScatterChart aria-label="Dots" height={200} series={[{ name: 'A', data: [{ x: 1, y: 3 }, { x: 97, y: 151 }] }]} />)
    for (const dot of container.querySelectorAll('circle')) expect(Number(dot.getAttribute('cy'))).toBeGreaterThanOrEqual(12)
  })

  it('still draws where ResizeObserver does not exist, such as in the tests of an application', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    try {
      render(<BarChart label="Bars" labels={['Mon']} series={[{ name: 'Gateway', data: [1] }]} />)
      render(<Heatmap aria-label="Heat" columnLabels={['A']} rows={[{ label: 'Mon', values: [1] }]} />)
      expect(screen.getByRole('img', { name: 'Bars' })).toBeInTheDocument()
      expect(screen.getByRole('img', { name: 'Heat' })).toBeInTheDocument()
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('hides the data table in a box, because a hidden table keeps its width and widens the page', () => {
    render(<BarChart label="Bars" labels={['Mon']} series={[{ name: 'Gateway', data: [1] }]} />)
    const table = screen.getByRole('table', { name: 'Bars' })
    expect(table).not.toHaveClass('teal-u-sr-only')
    expect(table.parentElement).toHaveClass('teal-u-sr-only')
  })

  it('thins labels that would touch, and shortens one that has no room', () => {
    const ticks = Array.from({ length: 12 }, (_, index) => ({ label: `Week ${index + 10}`, position: index * 20 }))
    expect(spreadTicks(ticks, 20)).toHaveLength(4)
    expect(spreadTicks(ticks, 200)).toHaveLength(12)
    expect(fitText('Nightly backup of the library', 80)).toMatch(/^Nightly.*…$/)
  })

  it('reads left to right in a right-to-left page, so labels stay on their side of the axis', () => {
    render(<BarChart label="Bars" labels={['Mon']} series={[{ name: 'Gateway', data: [1] }]} />)
    expect(screen.getByRole('img', { name: 'Bars' })).toHaveAttribute('direction', 'ltr')
  })

  it('prints a QR code dark on white in both themes, because many scanners cannot read an inverted one', () => {
    render(<QrCode value="https://harbour.example" />)
    const code = screen.getByRole('img', { name: 'QR code' })
    expect(code.querySelector('rect')).toHaveAttribute('fill', '#fff')
    expect(code.querySelector('path')).toHaveAttribute('fill', '#131e20')
  })
})
