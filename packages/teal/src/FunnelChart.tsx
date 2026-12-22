import { forwardRef, type SVGAttributes } from 'react'
import { chartText, textWidth } from './chart-marks'
import { cn } from './cn'

export interface FunnelStage {
  /** Stage name rendered inside the band. */
  name: string
  /** Stage value; typically non-increasing down the funnel. */
  value: number
}

export interface FunnelChartProps extends Omit<SVGAttributes<SVGSVGElement>, 'aria-label'> {
  /** Accessible description of the funnel, applied as aria-label. */
  'aria-label': string
  /** Stages from top (widest) to bottom. */
  stages: FunnelStage[]
  /** SVG width in pixels. */
  width?: number
  /** SVG height in pixels. */
  height?: number
  /** Shows the stage-to-stage conversion percentage next to each junction. */
  showPercentages?: boolean
}

const FILL = 'var(--teal-color-primary)'
const LABEL_COLOR = 'var(--teal-color-on-primary)'

const STAGE_GAP = 6
const MIN_WIDTH_RATIO = 0.08
const LABEL_FONT_SIZE = 12
/** Approximate character advance at the label font size; decides whether a label fits its band. */
const LABEL_CHAR_WIDTH = 6.6
const LABEL_PADDING = 16
const OUTSIDE_LABEL_OFFSET = 8
const LINE_HEIGHT = 15

export const FunnelChart = forwardRef<SVGSVGElement, FunnelChartProps>(function FunnelChart(
  { 'aria-label': ariaLabel, className, stages, width = 320, height = 240, showPercentages = true, ...props },
  ref,
) {
  const maxValue = stages.length > 0 ? Math.max(...stages.map((stage) => stage.value), 1) : 1
  const bandHeight = stages.length > 0 ? (height - STAGE_GAP * (stages.length - 1)) / stages.length : 0
  const centerX = width / 2

  function widthOf(value: number) {
    const ratio = Math.max(value / maxValue, 0)
    return Math.max(ratio, MIN_WIDTH_RATIO) * width
  }

  const summary =
    stages.length === 0
      ? 'No stages'
      : stages
          .map((stage, index) => {
            const previous = stages[index - 1]
            const conversion =
              previous && previous.value > 0
                ? `, ${Math.round((stage.value / previous.value) * 100)}% of previous`
                : ''
            return `${stage.name}: ${stage.value}${conversion}`
          })
          .join('; ')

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
        {stages.map((stage, index) => {
          const top = index * (bandHeight + STAGE_GAP)
          const topWidth = widthOf(stage.value)
          const next = stages[index + 1]
          const bottomWidth = next ? widthOf(next.value) : topWidth * 0.7
          const points = [
            `${centerX - topWidth / 2},${top}`,
            `${centerX + topWidth / 2},${top}`,
            `${centerX + bottomWidth / 2},${top + bandHeight}`,
            `${centerX - bottomWidth / 2},${top + bandHeight}`,
          ].join(' ')
          const conversion =
            next && stage.value > 0 ? Math.round((next.value / stage.value) * 100) : undefined
          const fullLabel = `${stage.name} · ${stage.value}`
          // A label has to fit halfway down, where the band has already narrowed.
          const middleWidth = (topWidth + bottomWidth) / 2
          const maxChars = Math.floor((middleWidth - LABEL_PADDING) / LABEL_CHAR_WIDTH)
          const outsideX = centerX + middleWidth / 2 + OUTSIDE_LABEL_OFFSET
          const fitsOutside = outsideX + textWidth(fullLabel) <= width
          // Inside the band when it fits there, else beside it, else in the band on two lines. Only the name may lose its end.
          const value = String(stage.value)
          const labelOutside = maxChars < Math.max(4, value.length) || (maxChars < fullLabel.length && fitsOutside)
          const shorten = (text: string, room: number) =>
            text.length <= room ? text : `${text.slice(0, Math.max(1, room - 1)).trimEnd()}…`
          const lines =
            labelOutside || maxChars >= fullLabel.length
              ? [fullLabel]
              : bandHeight >= LINE_HEIGHT * 2
                ? [shorten(stage.name, maxChars), value]
                : [`${shorten(stage.name, maxChars - value.length - 3)} · ${value}`]

          return (
            <g key={index}>
              <polygon points={points} fill={FILL} fillOpacity={1 - index * (0.2 / Math.max(stages.length, 1))}>
                <title>{`${stage.name}: ${stage.value}`}</title>
              </polygon>
              {labelOutside ? (
                <text
                  x={outsideX}
                  y={top + bandHeight / 2}
                  textAnchor="start"
                  dominantBaseline="middle"
                  {...chartText}
                >
                  {fullLabel}
                </text>
              ) : (
                lines.map((line, row) => (
                  <text
                    key={row}
                    x={centerX}
                    y={top + bandHeight / 2 + (row - (lines.length - 1) / 2) * LINE_HEIGHT}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={LABEL_FONT_SIZE}
                    fontWeight={600}
                    fill={LABEL_COLOR}
                  >
                    {line}
                  </text>
                ))
              )}
              {showPercentages && conversion !== undefined ? (
                <text
                  x={width - 4}
                  y={top + bandHeight + STAGE_GAP / 2}
                  textAnchor="end"
                  dominantBaseline="middle"
                  {...chartText}
                >
                  {`${conversion}%`}
                </text>
              ) : null}
            </g>
          )
        })}
      </svg>
      <span className="teal-u-sr-only">{summary}</span>
    </>
  )
})
