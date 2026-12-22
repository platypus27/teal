import { forwardRef, type SVGAttributes } from 'react'
import { chartEmpty, chartText } from './chart-marks'
import { cn } from './cn'

export interface GaugeThreshold {
  /** Value at which this zone ends; the last zone always extends to `max`. */
  upTo: number
  /** Zone color; defaults to a palette slot by index. */
  color?: string
  /** Zone name used in the accessible summary. */
  label?: string
}

export interface GaugeChartProps extends Omit<SVGAttributes<SVGSVGElement>, 'aria-label'> {
  /** Accessible description of the gauge, applied as aria-label. */
  'aria-label': string
  /** Current value; the arc is clamped to the min–max range. */
  value: number
  /** Lower bound of the scale. */
  min?: number
  /** Upper bound of the scale. */
  max?: number
  /** Threshold zones drawn along the arc. */
  thresholds?: GaugeThreshold[]
  /** Caption rendered under the center value. */
  label?: string
  /** SVG width in pixels. */
  width?: number
  /** SVG height in pixels. */
  height?: number
}

const ZONE_PALETTE = ['var(--teal-color-tertiary)', 'var(--teal-color-warning)', 'var(--teal-color-error)']
const FILL_FALLBACK = 'var(--teal-color-primary)'
const VALUE_COLOR = 'var(--teal-color-on-surface)'

const STROKE_WIDTH = 14
/** Zones are a thin ring outside the value, so the two never look like one bar. */
const ZONE_WIDTH = 4
const ZONE_GAP = 4

export const GaugeChart = forwardRef<SVGSVGElement, GaugeChartProps>(function GaugeChart(
  {
    'aria-label': ariaLabel,
    className,
    value,
    min = 0,
    max = 100,
    thresholds = [],
    label,
    width = 220,
    height = 140,
    ...props
  },
  ref,
) {
  const centerX = width / 2
  const centerY = height - 22
  const radius = Math.max(Math.min(centerX, centerY) - STROKE_WIDTH, 1)
  const zoneRadius = radius + STROKE_WIDTH / 2 + ZONE_GAP
  const range = max - min || 1
  const fraction = Math.min(1, Math.max(0, (value - min) / range))

  function pointAt(frac: number, r: number) {
    const angle = Math.PI - frac * Math.PI
    return { x: centerX + r * Math.cos(angle), y: centerY - r * Math.sin(angle) }
  }

  // The whole gauge is half a circle, so no arc on it is ever the large one.
  function arcPath(from: number, to: number, r = radius) {
    const start = pointAt(from, r)
    const end = pointAt(to, r)
    return `M ${start.x} ${start.y} A ${r} ${r} 0 0 1 ${end.x} ${end.y}`
  }

  const defaultZone = { from: min, to: max, color: FILL_FALLBACK, label: undefined as string | undefined }
  const zones =
    thresholds.length > 0
      ? thresholds.map((zone, index) => ({
          from: index === 0 ? min : (thresholds[index - 1]?.upTo ?? min),
          to: Math.min(zone.upTo, max),
          color: zone.color ?? ZONE_PALETTE[index % ZONE_PALETTE.length] ?? FILL_FALLBACK,
          label: zone.label,
        }))
      : [defaultZone]

  const activeZone =
    zones.find((zone) => value <= zone.to || zone === zones[zones.length - 1]) ??
    zones[zones.length - 1] ??
    defaultZone

  const zoneSummary = thresholds.length > 0 ? `; zones: ${zones.map((z) => z.label ?? `${z.from}–${z.to}`).join(', ')}` : ''
  const summary = `Value ${value} between ${min} and ${max}${zoneSummary}`

  const minLabelX = Math.max(2, centerX - radius - STROKE_WIDTH / 2)
  const maxLabelX = Math.min(width - 2, centerX + radius + STROKE_WIDTH / 2)

  return (
    <>
      <svg
        ref={ref}
        role="img"
        aria-label={ariaLabel}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        direction="ltr"
        className={cn('teal-chart teal-u-block teal-u-h-auto teal-u-max-w-full teal-u-overflow-visible', className)}
        {...props}
      >
        <path d={arcPath(0, 1)} fill="none" stroke={chartEmpty} strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
        {zones.map((zone, index) => {
          if (thresholds.length === 0) return null
          const from = Math.max(0, (zone.from - min) / range)
          const to = Math.min(1, (zone.to - min) / range)
          if (to <= from) return null
          // Rounded ends reach past the arc, so each inner end steps back to leave a gap.
          const step = ZONE_WIDTH / (Math.PI * zoneRadius)
          const inner = to - from > 2 * step ? step : 0
          return (
            <path
              key={index}
              d={arcPath(from > 0 ? from + inner : from, to < 1 ? to - inner : to, zoneRadius)}
              fill="none"
              stroke={zone.color}
              strokeWidth={ZONE_WIDTH}
              strokeLinecap="round"
            />
          )
        })}
        {fraction > 0 ? (
          <path
            d={arcPath(0, fraction)}
            fill="none"
            stroke={activeZone.color}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
          />
        ) : null}
        <text x={minLabelX} y={centerY + 20} textAnchor="start" {...chartText}>
          {min}
        </text>
        <text x={maxLabelX} y={centerY + 20} textAnchor="end" {...chartText}>
          {max}
        </text>
        <text x={centerX} y={centerY - 6} textAnchor="middle" fontSize={26} fontWeight={800} fill={VALUE_COLOR}>
          {value}
        </text>
        {label ? (
          <text x={centerX} y={centerY + 6} textAnchor="middle" dominantBaseline="hanging" {...chartText}>
            {label}
          </text>
        ) : null}
      </svg>
      <span className="teal-u-sr-only">{summary}</span>
    </>
  )
})
