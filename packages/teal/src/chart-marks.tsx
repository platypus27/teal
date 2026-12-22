import { createContext, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type ReactNode, type Ref, type SVGAttributes } from 'react'
import { useOverflowing } from './use-overflowing'

/**
 * What the charts share besides colour. Every series also has its own marker,
 * dash and texture, so it can be told apart without seeing its colour.
 */

/** Text on an axis, a legend or a mark. */
export const chartText = { fontSize: 12, fill: 'var(--teal-color-on-surface-variant)' } as const

/** The empty part of a gauge or grid. It shows on a page and on a card. */
export const chartEmpty = 'color-mix(in srgb, var(--teal-color-on-surface) 10%, transparent)'

/** Grid lines and axes stay behind the data. */
export const chartRule = 'color-mix(in srgb, var(--teal-color-on-surface) 14%, transparent)'

const LOOKS = 5
/** Steps once more after each full round of colours, so a repeated colour gets another look. */
const lookOf = (index: number) => (index + Math.floor(index / LOOKS)) % LOOKS

const DASHES = [undefined, '7 5', '1 5', '12 5 1 5', '4 4']
/** Dash of a line that has no markers. */
export const seriesDash = (index: number) => DASHES[lookOf(index)]

interface MarkerProps extends Omit<SVGAttributes<SVGCircleElement & SVGPathElement>, 'x' | 'y' | 'r'> {
  index: number
  r: number
  x: number
  y: number
}

/** The marker of a series: circle, square, diamond, triangle or cross, all about the same size to the eye. */
export function SeriesMarker({ index, r, x, y, ...props }: MarkerProps) {
  const look = lookOf(index)
  if (look === 0) return <circle cx={x} cy={y} r={r} {...props} />
  const s = r * 0.9
  const l = r * 1.3
  const t = r * 0.45
  const d = {
    1: `M${x - s},${y - s}h${2 * s}v${2 * s}h${-2 * s}Z`,
    2: `M${x},${y - l}L${x + l},${y}L${x},${y + l}L${x - l},${y}Z`,
    3: `M${x},${y - l}L${x + l},${y + s}H${x - l}Z`,
    4: `M${x - t},${y - l}h${2 * t}V${y - t}H${x + l}v${2 * t}H${x + t}V${y + l}h${-2 * t}V${y + t}H${x - l}v${-2 * t}H${x - t}Z`,
  }[look]
  return <path d={d} {...props} />
}

const TEXTURES: ReactNode[] = [
  null,
  <path key="1" d="M-2,2L2,-2M0,8L8,0M6,10L10,6" />,
  <path key="2" d="M2,2h0M6,6h0" strokeWidth={2.5} strokeLinecap="round" />,
  <path key="3" d="M0,2H8M0,6H8" />,
  <path key="4" d="M0,4H8M4,0V8" />,
]

/**
 * The texture of a filled series: plain, stripes, dots, lines or grid. Returns
 * the pattern to draw once and the fill for a second shape over the coloured one.
 */
export function useSeriesTextures(count: number) {
  const id = `teal-chart${useId().replace(/\W/g, '')}`
  const looks = Array.from(new Set(Array.from({ length: count }, (_, index) => lookOf(index)))).filter(Boolean)
  return {
    patterns: looks.length ? (
      <defs>
        {looks.map((look) => (
          <pattern key={look} id={`${id}-${look}`} width={8} height={8} patternUnits="userSpaceOnUse">
            <g fill="none" stroke="var(--teal-surface-card)" strokeOpacity={0.5} strokeWidth={1.5}>{TEXTURES[look]}</g>
          </pattern>
        ))}
      </defs>
    ) : null,
    textureAt: (index: number) => (lookOf(index) ? `url(#${id}-${lookOf(index)})` : undefined),
  }
}

/** Legend key of a line or point series: its marker on a piece of its line. */
export function LineKey({ color, dash, index, line = true }: { color: string; dash?: boolean; index: number; line?: boolean }) {
  return (
    <svg aria-hidden="true" width={line ? 22 : 12} height={12} className="teal-chart teal-u-shrink-0">
      {line ? <path d="M1,6H21" stroke={color} strokeWidth={2} strokeLinecap="round" strokeDasharray={dash ? seriesDash(index) : undefined} /> : null}
      {dash ? null : <SeriesMarker index={index} x={line ? 11 : 6} y={6} r={4} fill={color} />}
    </svg>
  )
}

/** Legend key of a filled series: a tile of its colour and texture. */
export function FillKey({ color, texture }: { color: string; texture: string | undefined }) {
  return (
    <svg aria-hidden="true" width={12} height={12} className="teal-chart teal-u-shrink-0">
      <rect width={12} height={12} rx={3} fill={color} />
      {texture ? <rect width={12} height={12} rx={3} fill={texture} /> : null}
    </svg>
  )
}

/** Rough width of a label at the chart text size. */
export const textWidth = (text: string, size: number = chartText.fontSize) => text.length * size * 0.58

/** Shortens a label to the room it has. */
export function fitText(text: string, room: number) {
  if (textWidth(text) <= room) return text
  return `${text.slice(0, Math.max(1, Math.floor(room / (chartText.fontSize * 0.58)) - 1)).trimEnd()}…`
}

/** Adds a tick at either end when the data goes past the last round value, so that no mark leaves the plot. */
export function coverTicks(ticks: number[], min: number, max: number) {
  const [first = 0, second = first + 1] = ticks
  const step = second - first
  const covered = [...ticks]
  const add = (from: number, by: number) => Number((from + by).toFixed(10))
  if (min < first) covered.unshift(add(first, -step))
  const last = ticks[ticks.length - 1] ?? first
  if (max > last) covered.push(add(last, step))
  return covered
}

/** Room beside the plot for the labels of the vertical axis. */
export const axisRoom = (labels: string[], width: number) =>
  Math.max(36, Math.min(width * 0.36, Math.max(0, ...labels.map((label) => textWidth(label))) + 14))

/** Keeps every nth tick of a horizontal axis, so that labels never run into each other. */
export function spreadTicks<Tick extends { label: string }>(ticks: Tick[], band: number) {
  const widest = Math.max(0, ...ticks.map(({ label }) => textWidth(label))) + 8
  const step = Math.max(1, Math.ceil(widest / Math.max(1, band)))
  return ticks.filter((_, index) => index % step === 0)
}

/** Lets a grid that cannot get narrower scroll by itself, also with the keyboard, so the page never does. */
export function ChartScroll({ children, label }: { children: ReactNode; label: string | undefined }) {
  const [overflowing, viewportRef] = useOverflowing<Element>()
  return (
    <div
      ref={viewportRef}
      // A chart reads from left to right in every language, so it also opens at its left end.
      dir="ltr"
      {...(overflowing ? { 'aria-label': label, role: 'group', tabIndex: 0 } : {})}
      className="teal-focus-ring teal-u-max-w-full teal-u-overflow-x-auto"
    >
      {children}
    </div>
  )
}

/** Natural width of a chart that redraws itself to fit. ChartContainer reads it. */
export const NaturalWidthContext = createContext<number | undefined>(undefined)

/**
 * The width a chart really has. A chart redraws at that width instead of
 * shrinking like a picture, which would make its text too small on a phone.
 */
export function useFittedWidth(width: number, ref: Ref<HTMLDivElement>) {
  const [available, setAvailable] = useState(width)
  const node = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => node.current as HTMLDivElement)
  useLayoutEffect(() => {
    const element = node.current
    if (!element) return
    const measure = () => setAvailable(element.clientWidth || width)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [width])
  return [Math.min(width, available), node] as const
}
