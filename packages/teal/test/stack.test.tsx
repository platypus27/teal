import { render, screen } from '@testing-library/react'
import { Stack } from '../src/Stack'

describe('Stack', () => {
  it('renders children in a column flex container by default', () => {
    render(
      <Stack data-testid="stack">
        <span>First</span>
        <span>Second</span>
      </Stack>,
    )

    const stack = screen.getByTestId('stack')
    expect(stack.className).toContain('teal-u-flex')
    expect(stack.className).toContain('teal-u-flex-col')
    expect(stack).toContainElement(screen.getByText('First'))
    expect(stack).toContainElement(screen.getByText('Second'))
  })

  it('switches to a row direction', () => {
    render(<Stack data-testid="stack" direction="row" />)
    expect(screen.getByTestId('stack').className).toContain('teal-u-flex-row')
  })

  it('maps a numeric gap to the Tailwind spacing scale', () => {
    render(<Stack data-testid="stack" gap={4} />)
    const stack = screen.getByTestId('stack')
    expect(stack).toHaveClass('teal-prop-gap')
    expect(stack.style.getPropertyValue('--teal-prop-gap')).toBe('1rem')
  })

  it('passes a string gap through untouched', () => {
    render(<Stack data-testid="stack" gap="var(--custom-gap)" />)
    expect(screen.getByTestId('stack').style.getPropertyValue('--teal-prop-gap')).toBe('var(--custom-gap)')
  })

  it('applies alignment, distribution and wrapping through classes', () => {
    render(<Stack data-testid="stack" align="center" justify="between" wrap />)
    expect(screen.getByTestId('stack')).toHaveClass('teal-u-items-center', 'teal-u-justify-between', 'teal-u-flex-wrap')
  })

  // An inline declaration beats every class, so a prop may not write one: the app's class has to be able to win.
  it('writes no style property of its own, only a variable a class reads', () => {
    render(<Stack data-testid="stack" gap={4} align="end" justify="evenly" />)
    const stack = screen.getByTestId('stack')
    expect(stack.style.gap).toBe('')
    expect(stack.style.alignItems).toBe('')
    expect(stack.style.justifyContent).toBe('')
    expect(stack.getAttribute('style')).toBe('--teal-prop-gap: 1rem;')
  })

  it('a nested Stack without a gap does not take its parent gap', () => {
    render(
      <Stack data-testid="outer" gap={6}>
        <Stack data-testid="inner" />
      </Stack>,
    )
    const inner = screen.getByTestId('inner')
    expect(inner).not.toHaveClass('teal-prop-gap')
    expect(inner.style.getPropertyValue('--teal-prop-gap')).toBe('')
  })

  it('renders as a different element via the as prop', () => {
    render(<Stack data-testid="stack" as="section" />)
    expect(screen.getByTestId('stack').tagName).toBe('SECTION')
  })

  it('merges a caller className and style', () => {
    render(<Stack data-testid="stack" className="teal-u-mt-4" style={{ padding: 8 }} />)
    const stack = screen.getByTestId('stack')
    expect(stack.className).toContain('teal-u-mt-4')
    expect(stack.style.padding).toBe('8px')
  })
})
