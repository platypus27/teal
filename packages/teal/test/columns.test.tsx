import { render, screen } from '@testing-library/react'
import { Columns } from '../src/Columns'

describe('Columns', () => {
  it('renders a grid with three collapsing columns by default', () => {
    render(
      <Columns data-testid="columns">
        <span>First</span>
        <span>Second</span>
      </Columns>,
    )

    const columns = screen.getByTestId('columns')
    expect(columns.className).toContain('teal-u-grid')
    expect(columns.className).toContain('lg:teal-u-grid-cols-3')
    expect(columns.className).toContain('teal-u-grid-cols-1')
    expect(columns).toContainElement(screen.getByText('First'))
  })

  it('switches the column count', () => {
    render(<Columns data-testid="columns" columns={4} />)
    expect(screen.getByTestId('columns').className).toContain('lg:teal-u-grid-cols-4')
  })

  it('maps a numeric gap to the Tailwind spacing scale', () => {
    render(<Columns data-testid="columns" gap={4} />)
    const columns = screen.getByTestId('columns')
    expect(columns).toHaveClass('teal-prop-gap')
    expect(columns.style.getPropertyValue('--teal-prop-gap')).toBe('1rem')
    expect(columns.style.gap).toBe('')
  })

  it('passes a string gap through untouched', () => {
    render(<Columns data-testid="columns" gap="var(--custom-gap)" />)
    expect(screen.getByTestId('columns').style.getPropertyValue('--teal-prop-gap')).toBe('var(--custom-gap)')
  })

  it('a nested Columns without a gap does not take its parent gap', () => {
    render(
      <Columns data-testid="outer" gap={6}>
        <Columns data-testid="inner" />
      </Columns>,
    )
    const inner = screen.getByTestId('inner')
    expect(inner).not.toHaveClass('teal-prop-gap')
    expect(inner.getAttribute('style')).toBeNull()
  })

  it('merges a caller style', () => {
    render(<Columns data-testid="columns" gap={2} style={{ opacity: 0.5 }} />)
    const columns = screen.getByTestId('columns')
    expect(columns.style.opacity).toBe('0.5')
    expect(columns.style.getPropertyValue('--teal-prop-gap')).toBe('0.5rem')
  })

  it('renders as a different element via the as prop', () => {
    render(<Columns data-testid="columns" as="ul" />)
    expect(screen.getByTestId('columns').tagName).toBe('UL')
  })

  it('merges a caller className', () => {
    render(<Columns data-testid="columns" className="teal-u-mt-4" />)
    expect(screen.getByTestId('columns').className).toContain('teal-u-mt-4')
  })
})
