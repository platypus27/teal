import { forwardRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { ChartAxis, ChartContainer, ChartGrid, ChartLegend, chartColorAt, niceTicks } from './ChartContainer'
import { axisRoom, coverTicks, LineKey, NaturalWidthContext, seriesDash, SeriesMarker, spreadTicks, useFittedWidth } from './chart-marks'
import { cn } from './cn'
import { tooltipClasses } from './layer-classes'

export interface LineChartSeries {
  /** Line color; defaults to the chart palette. */
  color?: string
  /** Values aligned with `labels`. */
  data: number[]
  /** Series name used in the legend, tooltips, and data table. */
  name: string
}

export interface LineChartPoint {
  /** Resolved point color. */
  color: string
  /** X category label of the point. */
  label: string
  /** Point index within the series. */
  pointIndex: number
  /** Series the point belongs to. */
  series: LineChartSeries
  /** Series index. */
  seriesIndex: number
  /** Raw point value (not the stacked cumulative value). */
  value: number
  /** X coordinate within the SVG. */
  x: number
  /** Y coordinate of the plotted (possibly stacked) point within the SVG. */
  y: number
}

export interface LineChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Accessible chart summary, applied as the SVG aria-label. */
  label: string
  /** X-axis category labels. */
  labels: string[]
  /** Custom tooltip renderer for the hovered or focused point; falls back to a simple SVG title. */
  renderTooltip?: (point: LineChartPoint) => ReactNode
  /** One or more series to plot. */
  series: LineChartSeries[]
  /** SVG height in pixels. */
  height?: number
  /** Fill opacity of the area between 0 and 1; only used with `type="area"`. */
  opacity?: number
  /** Shows axes with tick labels. */
  showAxis?: boolean
  /** Shows horizontal grid lines. */
  showGrid?: boolean
  /** Shows a legend below the chart. */
  showLegend?: boolean
  /** Draws focusable point markers at each value. */
  showPoints?: boolean
  /** Stacks series on top of each other instead of overlaying them; only used with `type="area"`. */
  stacked?: boolean
  /** Renders bare lines or fills the area under each series. */
  type?: 'line' | 'area'
  /** SVG width in pixels. */
  width?: number
}


export const LineChart = forwardRef<HTMLDivElement, LineChartProps>(function LineChart(
  {
    className,
    height = 300,
    label,
    labels,
    opacity = 0.25,
    renderTooltip,
    series,
    showAxis = true,
    showGrid = true,
    showLegend = true,
    showPoints = true,
    stacked = false,
    type = 'line',
    width: naturalWidth = 560,
    ...props
  },
  ref,
) {
  const [active, setActive] = useState<{ seriesIndex: number; pointIndex: number } | null>(null)

  const [width, fitRef] = useFittedWidth(naturalWidth, ref)

  const isArea = type === 'area'
  // Cumulative totals per category, used for stacked plots and the y domain.
  const totals = labels.map((_, index) => series.reduce((sum, entry) => sum + Math.max(0, entry.data[index] ?? 0), 0))
  const allValues = isArea && stacked ? totals : series.flatMap((entry) => entry.data)
  const rawMin = isArea && stacked ? 0 : Math.min(0, ...allValues)
  const rawMax = Math.max(0, ...allValues)
  const yTicks = coverTicks(niceTicks(rawMin, rawMax === rawMin ? rawMax + 1 : rawMax), rawMin, rawMax)
  const yMin = yTicks[0] ?? 0
  const yMax = yTicks[yTicks.length - 1] ?? 1

  const padding = { top: 16, right: 16, bottom: 28, left: axisRoom(yTicks.map(String), width) }
  const plotWidth = width - padding.left - padding.right
  const plotHeight = height - padding.top - padding.bottom
  const baseline = padding.top + plotHeight

  function xAt(index: number) {
    return padding.left + (labels.length > 1 ? (index / (labels.length - 1)) * plotWidth : plotWidth / 2)
  }

  function yAt(value: number) {
    const ratio = yMax === yMin ? 0.5 : (value - yMin) / (yMax - yMin)
    return padding.top + (1 - ratio) * plotHeight
  }

  function colorAt(seriesIndex: number) {
    return series[seriesIndex]?.color ?? chartColorAt(seriesIndex)
  }

  // Plotted value of a point: raw for overlays and lines, cumulative when stacked.
  function plottedValue(seriesIndex: number, pointIndex: number) {
    if (!isArea || !stacked) return series[seriesIndex]?.data[pointIndex] ?? 0
    let sum = 0
    for (let index = 0; index <= seriesIndex; index += 1) sum += Math.max(0, series[index]?.data[pointIndex] ?? 0)
    return sum
  }

  function pointAt(seriesIndex: number, pointIndex: number): LineChartPoint {
    const entry: LineChartSeries = series[seriesIndex] ?? { name: '', data: [] }
    const value = entry.data[pointIndex] ?? 0
    return {
      color: colorAt(seriesIndex),
      label: labels[pointIndex] ?? String(pointIndex + 1),
      pointIndex,
      series: entry,
      seriesIndex,
      value,
      x: xAt(pointIndex),
      y: yAt(plottedValue(seriesIndex, pointIndex)),
    }
  }

  function areaPath(seriesIndex: number) {
    const topPoints = labels.map((_, index) => [xAt(index), yAt(plottedValue(seriesIndex, index))] as const)
    const bottomY = (index: number) =>
      stacked && seriesIndex > 0 ? yAt(plottedValue(seriesIndex - 1, index)) : yAt(Math.max(0, yMin))
    const bottomPoints = labels.map((_, index) => [xAt(index), bottomY(index)] as const).reverse()
    const all = [...topPoints, ...bottomPoints]
    return `M${all.map(([x, y]) => `${x},${y}`).join(' L')} Z`
  }

  const activePoint = active ? pointAt(active.seriesIndex, active.pointIndex) : null

  const columns = [
    { key: 'label', label: 'Category' },
    ...series.map((entry) => ({ key: entry.name, label: entry.name })),
  ]
  const rows = labels.map((category, index) => {
    const row: Record<string, string | number> = { label: category }
    series.forEach((entry) => {
      row[entry.name] = entry.data[index] ?? ''
    })
    return row
  })

  return (
    <NaturalWidthContext.Provider value={naturalWidth}>
    <ChartContainer
      ref={fitRef}
      label={label}
      width={width}
      height={height}
      columns={columns}
      data={rows}
      legend={showLegend ? <ChartLegend items={series.map((entry, index) => ({ name: entry.name, color: colorAt(index), mark: <LineKey color={colorAt(index)} dash={!showPoints} index={index} /> }))} /> : undefined}
      className={className}
      {...props}
    >
      {showGrid ? <ChartGrid positions={yTicks.map(yAt)} start={padding.left} end={width - padding.right} /> : null}
      {showAxis ? (
        <>
          <ChartAxis
            orientation="y"
            offset={padding.left}
            start={padding.top}
            end={baseline}
            ticks={yTicks.map((tick) => ({ position: yAt(tick), label: String(tick) }))}
          />
          <ChartAxis
            orientation="x"
            offset={baseline}
            start={padding.left}
            end={width - padding.right}
            ticks={spreadTicks(labels.map((category, index) => ({ position: xAt(index), label: category })), plotWidth / Math.max(1, labels.length - 1))}
          />
        </>
      ) : null}
      {series.map((entry, seriesIndex) => {
        const points = labels.map((_, index) => `${xAt(index)},${yAt(plottedValue(seriesIndex, index))}`).join(' ')
        const line = (
          <polyline
            key={entry.name}
            points={points}
            fill="none"
            stroke={colorAt(seriesIndex)}
            strokeWidth={2}
            strokeDasharray={showPoints ? undefined : seriesDash(seriesIndex)}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )
        return isArea ? (
          <g key={entry.name}>
            <path d={areaPath(seriesIndex)} fill={colorAt(seriesIndex)} fillOpacity={opacity} stroke="none" />
            {line}
          </g>
        ) : (
          line
        )
      })}
      {showPoints
        ? series.map((entry, seriesIndex) =>
            entry.data.map((value, pointIndex) => {
              const point = pointAt(seriesIndex, pointIndex)
              const isActive = active?.seriesIndex === seriesIndex && active?.pointIndex === pointIndex
              return (
                <SeriesMarker
                  key={`${seriesIndex}-${pointIndex}`}
                  index={seriesIndex}
                  x={point.x}
                  y={point.y}
                  r={isActive ? 6 : 4}
                  fill={point.color}
                  stroke={isActive ? 'var(--teal-color-on-surface)' : 'var(--teal-surface-card)'}
                  strokeWidth={isActive ? 2 : 1.5}
                  tabIndex={0}
                  role="img"
                  aria-label={`${entry.name}, ${point.label}: ${value}`}
                  className="teal-u-outline-none"
                  onMouseEnter={() => setActive({ seriesIndex, pointIndex })}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive({ seriesIndex, pointIndex })}
                  onBlur={() => setActive(null)}
                >
                  {renderTooltip ? null : <title>{`${entry.name}, ${point.label}: ${value}`}</title>}
                </SeriesMarker>
              )
            }),
          )
        : null}
      {activePoint && renderTooltip ? (
        <foreignObject x={0} y={0} width={width} height={height} className="teal-u-pointer-events-none teal-u-overflow-visible">
          <div
            role="status"
            className={cn(tooltipClasses, 'teal-u-absolute teal-u-w-max')}
            style={{ left: activePoint.x, top: activePoint.y, transform: 'translate(-50%, -120%)' }}
          >
            {renderTooltip(activePoint)}
          </div>
        </foreignObject>
      ) : null}
    </ChartContainer>
    </NaturalWidthContext.Provider>
  )
})
