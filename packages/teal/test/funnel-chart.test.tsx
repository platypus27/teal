import { render, screen } from '@testing-library/react'
import { FunnelChart } from '../src/FunnelChart'

const stages = [
  { name: 'Visited', value: 1000 },
  { name: 'Signed up', value: 400 },
  { name: 'Activated', value: 200 },
  { name: 'Paid', value: 50 },
]

describe('FunnelChart', () => {
  it('renders an img with the accessible label', () => {
    render(<FunnelChart aria-label="Signup funnel" stages={stages} />)

    expect(screen.getByRole('img', { name: 'Signup funnel' })).toBeInTheDocument()
  })

  it('renders one band per stage with its name and value', () => {
    const { container } = render(<FunnelChart aria-label="funnel" stages={stages} />)

    expect(container.querySelectorAll('polygon')).toHaveLength(4)
    expect(screen.getByText('Visited · 1000')).toBeInTheDocument()
    expect(screen.getByText('Paid · 50')).toBeInTheDocument()
  })

  it('shows conversion percentages between consecutive stages', () => {
    render(<FunnelChart aria-label="funnel" stages={stages} />)

    expect(screen.getByText('40%')).toBeInTheDocument()
    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(screen.getByText('25%')).toBeInTheDocument()
  })

  it('hides conversion percentages when showPercentages is off', () => {
    render(<FunnelChart aria-label="funnel" stages={stages} showPercentages={false} />)

    expect(screen.queryByText('40%')).not.toBeInTheDocument()
  })

  it('narrows bands as values shrink', () => {
    const { container } = render(<FunnelChart aria-label="funnel" stages={stages} />)

    const polygons = Array.from(container.querySelectorAll('polygon'))
    const topWidthOf = (polygon: Element) => {
      const [leftTop = '0,0', rightTop = '0,0'] = (polygon.getAttribute('points') ?? '').split(' ')
      return Number(rightTop.split(',')[0]) - Number(leftTop.split(',')[0])
    }
    expect(topWidthOf(polygons[0]!)).toBeGreaterThan(topWidthOf(polygons[3]!))
  })

  it('handles stages with zero value without division errors', () => {
    render(
      <FunnelChart
        aria-label="funnel"
        stages={[
          { name: 'A', value: 0 },
          { name: 'B', value: 0 },
        ]}
      />,
    )

    expect(screen.getByRole('img', { name: 'funnel' })).toBeInTheDocument()
  })

  it('shortens a label only when it fits neither in nor beside its band, and moves labels outside bands that are too narrow', () => {
    render(
      <FunnelChart
        aria-label="funnel"
        width={200}
        stages={[
          { name: 'Visited', value: 1000 },
          { name: 'Qualified leads', value: 620 },
          { name: 'Paid', value: 40 },
        ]}
      />,
    )

    // Halfway down, the band has room for 8 characters, and there is no room beside it. The number stays whole.
    expect(screen.getByText('Qualifi…')).toBeInTheDocument()
    expect(screen.getByText('620')).toBeInTheDocument()

    // 16px band (min-width floor) is too narrow; the label moves outside the band.
    const outside = screen.getByText('Paid · 40')
    expect(outside).toHaveAttribute('fill', 'var(--teal-color-on-surface-variant)')
    expect(Number(outside.getAttribute('x'))).toBeGreaterThan(100)
  })
})
