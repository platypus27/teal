import { render, screen } from '@testing-library/react'
import { Flex } from '../src/Flex'

describe('Flex', () => {
  it('renders children in a row flex container by default', () => {
    render(
      <Flex data-testid="flex">
        <span>First</span>
        <span>Second</span>
      </Flex>,
    )

    const flex = screen.getByTestId('flex')
    expect(flex.className).toContain('teal-u-flex')
    expect(flex.className).toContain('teal-u-flex-row')
    expect(flex).toContainElement(screen.getByText('First'))
    expect(flex).toContainElement(screen.getByText('Second'))
  })

  it('supports reverse and column directions', () => {
    render(<Flex data-testid="flex" direction="column-reverse" />)
    expect(screen.getByTestId('flex').className).toContain('teal-u-flex-col-reverse')
  })

  it('maps a numeric gap to the Tailwind spacing scale', () => {
    render(<Flex data-testid="flex" gap={4} />)
    const flex = screen.getByTestId('flex')
    expect(flex).toHaveClass('teal-prop-gap')
    expect(flex.style.getPropertyValue('--teal-prop-gap')).toBe('1rem')
  })

  it('passes a string gap through untouched', () => {
    render(<Flex data-testid="flex" gap="var(--custom-gap)" />)
    expect(screen.getByTestId('flex').style.getPropertyValue('--teal-prop-gap')).toBe('var(--custom-gap)')
  })

  it('applies alignment, distribution and wrapping through classes', () => {
    render(<Flex data-testid="flex" align="center" justify="between" wrap />)
    const flex = screen.getByTestId('flex')
    expect(flex).toHaveClass('teal-u-items-center', 'teal-u-justify-between', 'teal-u-flex-wrap')
  })

  // An inline declaration beats every class, so a prop may not write one: the app's class has to be able to win.
  it('writes no style property of its own, only variables a class reads', () => {
    render(<Flex data-testid="flex" gap={4} align="end" justify="evenly" />)
    const flex = screen.getByTestId('flex')
    expect(flex.style.gap).toBe('')
    expect(flex.style.alignItems).toBe('')
    expect(flex.style.justifyContent).toBe('')
    expect(flex.getAttribute('style')).toBe('--teal-prop-gap: 1rem;')
  })

  it('sets no gap class or variable when no gap is given', () => {
    render(<Flex data-testid="flex" />)
    const flex = screen.getByTestId('flex')
    expect(flex).not.toHaveClass('teal-prop-gap')
    expect(flex.getAttribute('style')).toBeNull()
  })

  // A custom property is inherited, so the class is what keeps a nested Flex from reading its parent's gap.
  it('a nested Flex without a gap does not take its parent gap', () => {
    render(
      <Flex data-testid="outer" gap={6}>
        <Flex data-testid="inner" />
      </Flex>,
    )
    const inner = screen.getByTestId('inner')
    expect(inner).not.toHaveClass('teal-prop-gap')
    expect(inner.style.getPropertyValue('--teal-prop-gap')).toBe('')
  })

  it('renders inline when inline is set', () => {
    render(<Flex data-testid="flex" inline />)
    expect(screen.getByTestId('flex').className).toContain('teal-u-inline-flex')
  })

  it('renders as a different element via the as prop', () => {
    render(<Flex data-testid="flex" as="nav" />)
    expect(screen.getByTestId('flex').tagName).toBe('NAV')
  })

  it('merges a caller className and style', () => {
    render(<Flex data-testid="flex" className="teal-u-mt-4" style={{ padding: 8 }} />)
    const flex = screen.getByTestId('flex')
    expect(flex.className).toContain('teal-u-mt-4')
    expect(flex.style.padding).toBe('8px')
  })

  it('lets the caller style win over the gap prop', () => {
    render(<Flex data-testid="flex" gap={4} style={{ gap: 3 }} />)
    const flex = screen.getByTestId('flex')
    expect(flex.style.gap).toBe('3px')
    expect(flex.style.getPropertyValue('--teal-prop-gap')).toBe('1rem')
  })
})
