import { forwardRef, type SVGAttributes } from 'react'
import { chartColorAt, ChartLegend } from './ChartContainer'
import { chartRule, chartText, LineKey, SeriesMarker } from './chart-marks'
import { cn } from './cn'

export interface RadarSeries {
  /** Series name used in the accessible summary. */
  name: string
  /** One value per axis, in axis order. */
  values: number[]
  /** Polygon color; defaults to a palette slot by series index. */
  color?: string
}

export interface RadarChartProps extends Omit<SVGAttributes<SVGSVGElement>, 'aria-label'> {
  /** Accessible description of the chart, applied as aria-label. */
  'aria-label': string
  /** Axis names, one per spoke, starting at the top and going clockwise. */
  axes: string[]
  /** Data series drawn as polygons. */
  series: RadarSeries[]
  /** Scale maximum; defaults to the largest value across all series. */
  max?: number
  /** Chart edge length in pixels. */
  size?: number
  /** Number of concentric grid rings. */
  rings?: number
  /** Names each series under the chart. On by default when there is more than one. */
  showLegend?: boolean
}


const LABEL_PAD = 40

export const RadarChart = forwardRef<SVGSVGElement, RadarChartProps>(function RadarChart(
  { 'aria-label': ariaLabel, className, axes, series, max, size = 280, rings = 4, showLegend = series.length > 1, ...props },
  ref,
) {
  const axisCount = axes.length
  const center = size / 2
  const radius = Math.max(center - LABEL_PAD, 1)
  const allValues = series.flatMap((entry) => entry.values)
  const scaleMax = max ?? (allValues.length > 0 ? Math.max(...allValues, 1) : 1)

  function axisAngle(index: number) {
    return (-90 + (index / axisCount) * 360) * (Math.PI / 180)
  }

  function pointAt(index: number, fraction: number) {
    const angle = axisAngle(index)
    const r = radius * Math.min(Math.max(fraction, 0), 1)
    return { x: center + r * Math.cos(angle), y: center + r * Math.sin(angle) }
  }

  function polygonPoints(indices: number[], fractionAt: (index: number) => number) {
    return indices
      .map((index) => {
        const point = pointAt(index, fractionAt(index))
        return `${point.x},${point.y}`
      })
      .join(' ')
  }

  const ringIndices = Array.from({ length: axisCount }, (_, index) => index)
  const ringLevels = Array.from({ length: rings }, (_, ring) => (ring + 1) / rings)

  const summary =
    series.length === 0
      ? 'No data'
      : series
          .map((entry) => `${entry.name}: ${entry.values.map((value, i) => `${axes[i] ?? i} ${value}`).join(', ')}`)
          .join('; ')

  return (
    <div className="teal-u-relative teal-u-min-w-0">
      <svg
        ref={ref}
        role="img"
        aria-label={ariaLabel}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        direction="ltr"
        className={cn('teal-chart teal-u-block teal-u-h-auto teal-u-max-w-full teal-u-overflow-visible', className)}
        {...props}
      >
        {ringLevels.map((level) => (
          <polygon
            key={level}
            points={polygonPoints(ringIndices, () => level)}
            fill="none"
            stroke={chartRule}
            strokeWidth={1}
          />
        ))}
        {ringIndices.map((index) => {
          const end = pointAt(index, 1)
          return <line key={index} x1={center} y1={center} x2={end.x} y2={end.y} stroke={chartRule} />
        })}
        {series.map((entry, seriesIndex) => {
          const color = entry.color ?? chartColorAt(seriesIndex)
          return (
            <polygon
              key={seriesIndex}
              points={polygonPoints(ringIndices, (index) => (entry.values[index] ?? 0) / (scaleMax || 1))}
              fill={color}
              fillOpacity={0.15}
              stroke={color}
              strokeWidth={2}
              strokeLinejoin="round"
            >
              <title>{`${entry.name}: ${entry.values.join(', ')}`}</title>
            </polygon>
          )
        })}
        {series.map((entry, seriesIndex) =>
          ringIndices.map((index) => (
            <SeriesMarker
              key={`${seriesIndex}-${index}`}
              index={seriesIndex}
              r={3.5}
              fill={entry.color ?? chartColorAt(seriesIndex)}
              stroke="var(--teal-surface-card)"
              className="teal-u-pointer-events-none"
              {...pointAt(index, (entry.values[index] ?? 0) / (scaleMax || 1))}
            />
          )),
        )}
        {axes.map((axis, index) => {
          const point = pointAt(index, 1)
          const labelPoint = pointAt(index, 1 + 18 / radius)
          return (
            <text
              key={index}
              x={labelPoint.x}
              y={labelPoint.y}
              textAnchor={Math.abs(point.x - center) < 1 ? 'middle' : point.x > center ? 'start' : 'end'}
              dominantBaseline="middle"
              {...chartText}
            >
              {axis}
            </text>
          )
        })}
      </svg>
      {showLegend ? (
        <ChartLegend
          items={series.map((entry, index) => {
            const color = entry.color ?? chartColorAt(index)
            return { name: entry.name, color, mark: <LineKey color={color} index={index} /> }
          })}
        />
      ) : null}
      <span className="teal-u-sr-only">{summary}</span>
    </div>
  )
})
