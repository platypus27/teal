import { forwardRef, type SVGAttributes } from 'react'
import { chartEmpty, ChartScroll, chartText, fitText, textWidth } from './chart-marks'
import { cn } from './cn'

export interface HeatmapRow {
  /** Label rendered on the left of the row. */
  label: string
  /** Cell values in column order. */
  values: number[]
}

export interface HeatmapProps extends Omit<SVGAttributes<SVGSVGElement>, 'aria-label'> {
  /** Accessible description of the matrix, applied as aria-label. */
  'aria-label': string
  /** Rows of the matrix, top to bottom. */
  rows: HeatmapRow[]
  /** Column labels rendered above the grid. */
  columnLabels: string[]
  /** Cell edge length in pixels. */
  cellSize?: number
  /** Gap between cells in pixels. */
  cellGap?: number
}

const CELL_FILL = 'var(--teal-color-primary)'

const ROW_LABEL_WIDTH = 96

export const Heatmap = forwardRef<SVGSVGElement, HeatmapProps>(function Heatmap(
  { 'aria-label': ariaLabel, className, rows, columnLabels, cellSize = 28, cellGap = 4, ...props },
  ref,
) {
  const allValues = rows.flatMap((row) => row.values)
  const min = allValues.length > 0 ? Math.min(...allValues) : 0
  const max = allValues.length > 0 ? Math.max(...allValues) : 1
  const range = max - min || 1

  // Column names wider than a cell are set at an angle, so they never run into each other.
  const widest = Math.max(0, ...columnLabels.map((label) => textWidth(String(label))))
  const slanted = widest > cellSize + cellGap
  const COLUMN_LABEL_HEIGHT = slanted ? Math.ceil(widest * 0.71) + 14 : 22
  const width = ROW_LABEL_WIDTH + columnLabels.length * (cellSize + cellGap) + (slanted ? Math.ceil(widest * 0.71) : 0)
  const height = COLUMN_LABEL_HEIGHT + rows.length * (cellSize + cellGap)

  function cellFill(value: number) {
    const ratio = (value - min) / range
    if (ratio === 0 && min === max) return chartEmpty
    return CELL_FILL
  }

  function cellOpacity(value: number) {
    if (allValues.length === 0) return 1
    const ratio = (value - min) / range
    // Skips the middle tones, where neither ink could be read on the cell.
    return ratio < 0.5 ? 0.1 + ratio * 0.6 : 0.6 + ratio * 0.4
  }

  const summary =
    rows.length === 0
      ? 'No data'
      : `Min ${min}, max ${max}; ` +
        rows.map((row) => `${row.label}: ${row.values.join(', ')}`).join('; ')

  return (
    <>
      <ChartScroll label={ariaLabel}>
      <svg
        ref={ref}
        role="img"
        aria-label={ariaLabel}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        direction="ltr"
        className={cn('teal-chart teal-u-block', className)}
        {...props}
      >
        {columnLabels.map((column, columnIndex) => {
          const x = ROW_LABEL_WIDTH + columnIndex * (cellSize + cellGap) + cellSize / 2
          const y = COLUMN_LABEL_HEIGHT - 8
          return (
            <text
              key={columnIndex}
              x={x}
              y={y}
              textAnchor={slanted ? 'start' : 'middle'}
              transform={slanted ? `rotate(-45 ${x} ${y})` : undefined}
              {...chartText}
            >
              {column}
            </text>
          )
        })}
        {rows.map((row, rowIndex) => (
          <g key={rowIndex}>
            <text
              x={ROW_LABEL_WIDTH - 8}
              y={COLUMN_LABEL_HEIGHT + rowIndex * (cellSize + cellGap) + cellSize / 2}
              textAnchor="end"
              dominantBaseline="middle"
              {...chartText}
            >
              {fitText(row.label, ROW_LABEL_WIDTH - 10)}
            </text>
            {row.values.map((value, columnIndex) => {
              const x = ROW_LABEL_WIDTH + columnIndex * (cellSize + cellGap)
              const y = COLUMN_LABEL_HEIGHT + rowIndex * (cellSize + cellGap)
              const opacity = cellOpacity(value)
              return (
                <g key={columnIndex}>
                  <rect x={x} y={y} width={cellSize} height={cellSize} rx={6} fill={cellFill(value)} fillOpacity={opacity}>
                    <title>{`${row.label}, ${columnLabels[columnIndex] ?? columnIndex}: ${value}`}</title>
                  </rect>
                  {textWidth(String(value), 11) <= cellSize - 4 ? (
                    <text
                      x={x + cellSize / 2}
                      y={y + cellSize / 2}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={11}
                      fontWeight={600}
                      fill={opacity > 0.5 && cellFill(value) === CELL_FILL ? 'var(--teal-color-on-primary)' : 'var(--teal-color-on-surface)'}
                      className="teal-u-pointer-events-none"
                    >
                      {value}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </g>
        ))}
      </svg>
      </ChartScroll>
      <span className="teal-u-sr-only">{summary}</span>
    </>
  )
})
