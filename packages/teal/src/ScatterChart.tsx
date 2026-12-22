import { forwardRef, type SVGAttributes } from 'react'
import { ChartAxis, chartColorAt, ChartGrid, ChartLegend, niceTicks } from './ChartContainer'
import { axisRoom, chartText, coverTicks, LineKey, SeriesMarker, spreadTicks, useFittedWidth } from './chart-marks'
import { cn } from './cn'

export interface ScatterPoint {
  /** X value on the horizontal axis. */
  x: number
  /** Y value on the vertical axis. */
  y: number
  /** Optional magnitude mapped to the dot radius when `sizeEncoding` is on. */
  size?: number
  /** Tooltip text for the point; falls back to "x, y". */
  label?: string
}

export interface ScatterSeries {
  /** Series name used in the accessible summary and point tooltips. */
  name: string
  /** Points to plot. */
  data: ScatterPoint[]
  /** Dot color; defaults to a palette slot by series index. */
  color?: string
}

export interface ScatterChartProps extends Omit<SVGAttributes<SVGSVGElement>, 'aria-label'> {
  /** Accessible description of the chart, applied as aria-label. */
  'aria-label': string
  /** Data series to plot. */
  series: ScatterSeries[]
  /** SVG width in pixels. */
  width?: number
  /** SVG height in pixels. */
  height?: number
  /** Caption rendered under the x axis. */
  xAxisLabel?: string
  /** Caption rendered alongside the y axis. */
  yAxisLabel?: string
  /** Maps each point's `size` value to the dot radius. */
  sizeEncoding?: boolean
  /** Names each series under the chart. On by default when there is more than one. */
  showLegend?: boolean
}


function formatNumber(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, '')
}

export const ScatterChart = forwardRef<SVGSVGElement, ScatterChartProps>(function ScatterChart(
  {
    'aria-label': ariaLabel,
    className,
    series,
    width: naturalWidth = 360,
    height = 240,
    xAxisLabel,
    yAxisLabel,
    showLegend = series.length > 1,
    sizeEncoding = false,
    ...props
  },
  ref,
) {
  const [width, fitRef] = useFittedWidth(naturalWidth, null)
  const allPoints = series.flatMap((entry) => entry.data)
  const xs = allPoints.map((point) => point.x)
  const ys = allPoints.map((point) => point.y)
  // The axes run from round value to round value, so every point lies inside them.
  const ticksOf = (values: number[]) => {
    if (values.length === 0) return []
    const min = Math.min(...values)
    const max = Math.max(...values)
    return coverTicks(niceTicks(min, max, 4), min, max)
  }
  const xTicks = ticksOf(xs)
  const yTicks = ticksOf(ys)
  const [xMin, xMax] = [xTicks[0] ?? 0, xTicks[xTicks.length - 1] ?? 1]
  const [yMin, yMax] = [yTicks[0] ?? 0, yTicks[yTicks.length - 1] ?? 1]
  const xRange = xMax - xMin || 1
  const yRange = yMax - yMin || 1

  const PAD = { top: 12, right: 12, bottom: xAxisLabel ? 44 : 28, left: axisRoom(yTicks.map(formatNumber), width) + (yAxisLabel ? 20 : 0) }
  const plotWidth = width - PAD.left - PAD.right
  const plotHeight = height - PAD.top - PAD.bottom

  function xAt(x: number) {
    return PAD.left + ((x - xMin) / xRange) * plotWidth
  }

  function yAt(y: number) {
    return PAD.top + (1 - (y - yMin) / yRange) * plotHeight
  }

  const sizes = sizeEncoding ? allPoints.map((point) => point.size ?? 0) : []
  const sizeMin = sizes.length > 0 ? Math.min(...sizes) : 0
  const sizeMax = sizes.length > 0 ? Math.max(...sizes) : 1
  const sizeRange = sizeMax - sizeMin || 1

  function radiusOf(point: ScatterPoint) {
    if (!sizeEncoding) return 5
    return 4 + ((point.size ?? 0) - sizeMin) / sizeRange * 8
  }

  const summary =
    series.length === 0
      ? 'No data'
      : series.map((entry) => `${entry.name}: ${entry.data.length} points`).join(', ')

  return (
    <div ref={fitRef} className="teal-u-relative teal-u-min-w-0">
      <svg
        ref={ref}
        role="img"
        aria-label={ariaLabel}
        width={naturalWidth}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        direction="ltr"
        className={cn('teal-chart teal-u-block teal-u-max-w-full teal-u-overflow-visible', className)}
        {...props}
      >
        <ChartGrid positions={yTicks.map(yAt)} start={PAD.left} end={width - PAD.right} />
        <ChartAxis
          orientation="y"
          offset={PAD.left}
          start={PAD.top}
          end={height - PAD.bottom}
          ticks={yTicks.map((tick) => ({ position: yAt(tick), label: formatNumber(tick) }))}
        />
        <ChartAxis
          orientation="x"
          offset={height - PAD.bottom}
          start={PAD.left}
          end={width - PAD.right}
          ticks={spreadTicks(xTicks.map((tick) => ({ position: xAt(tick), label: formatNumber(tick) })), plotWidth / Math.max(1, xTicks.length))}
        />
        {xAxisLabel ? (
          <text x={PAD.left + plotWidth / 2} y={height - 6} textAnchor="middle" {...chartText}>
            {xAxisLabel}
          </text>
        ) : null}
        {yAxisLabel ? (
          <text
            x={10}
            y={PAD.top + plotHeight / 2}
            textAnchor="middle"
            {...chartText}
            transform={`rotate(-90 10 ${PAD.top + plotHeight / 2})`}
          >
            {yAxisLabel}
          </text>
        ) : null}
        {series.map((entry, seriesIndex) =>
          entry.data.map((point, pointIndex) => (
            <SeriesMarker
              key={`${seriesIndex}-${pointIndex}`}
              index={seriesIndex}
              x={xAt(point.x)}
              y={yAt(point.y)}
              r={radiusOf(point)}
              stroke="var(--teal-surface-card)"
              fill={entry.color ?? chartColorAt(seriesIndex)}
              fillOpacity={0.85}
            >
              <title>
                {point.label ?? `${entry.name}: ${formatNumber(point.x)}, ${formatNumber(point.y)}`}
              </title>
            </SeriesMarker>
          )),
        )}
      </svg>
      {showLegend ? (
        <ChartLegend
          items={series.map((entry, index) => {
            const color = entry.color ?? chartColorAt(index)
            return { name: entry.name, color, mark: <LineKey color={color} index={index} line={false} /> }
          })}
        />
      ) : null}
      <span className="teal-u-sr-only">{summary}</span>
    </div>
  )
})
