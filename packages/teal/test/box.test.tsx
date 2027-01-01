import { render, screen } from '@testing-library/react'
import { Box } from '../src/Box'

describe('Box', () => {
  it('renders children in a plain div by default', () => {
    render(<Box data-testid="box">Content</Box>)

    const box = screen.getByTestId('box')
    expect(box.tagName).toBe('DIV')
    expect(box).toHaveTextContent('Content')
  })

  it('maps numeric spacing to the Tailwind spacing scale', () => {
    render(<Box data-testid="box" p={4} m={2} />)
    const box = screen.getByTestId('box')
    expect(box).toHaveClass('teal-prop-p', 'teal-prop-m')
    expect(box.style.getPropertyValue('--teal-prop-p')).toBe('1rem')
    expect(box.style.getPropertyValue('--teal-prop-m')).toBe('0.5rem')
  })

  it('sets a class and a variable for each axis that is given, and nothing for the others', () => {
    render(<Box data-testid="box" p={4} px={8} py={1} m={2} mx={0} />)
    const box = screen.getByTestId('box')
    expect(box).toHaveClass('teal-prop-p', 'teal-prop-px', 'teal-prop-py', 'teal-prop-m', 'teal-prop-mx')
    expect(box).not.toHaveClass('teal-prop-my')
    expect(box.style.getPropertyValue('--teal-prop-px')).toBe('2rem')
    expect(box.style.getPropertyValue('--teal-prop-py')).toBe('0.25rem')
    expect(box.style.getPropertyValue('--teal-prop-mx')).toBe('0rem')
    expect(box.style.getPropertyValue('--teal-prop-my')).toBe('')
  })

  // An inline declaration beats every class, so a prop may not write one: the app's class has to be able to win.
  it('writes no style property of its own', () => {
    render(<Box data-testid="box" p={4} px={8} py={1} m={2} mx={0} my={3} />)
    const box = screen.getByTestId('box')
    for (const property of ['padding', 'paddingInline', 'paddingBlock', 'margin', 'marginInline', 'marginBlock'] as const) {
      expect(box.style[property], property).toBe('')
    }
  })

  it('passes string spacing values through untouched', () => {
    render(<Box data-testid="box" p="var(--custom-pad)" />)
    expect(screen.getByTestId('box').style.getPropertyValue('--teal-prop-p')).toBe('var(--custom-pad)')
  })

  it('a nested Box without spacing does not take its parent spacing', () => {
    render(
      <Box data-testid="outer" p={4} m={2}>
        <Box data-testid="inner" />
      </Box>,
    )
    const inner = screen.getByTestId('inner')
    expect(inner.className).toBe('')
    expect(inner.getAttribute('style')).toBeNull()
  })

  it('renders as a different element via the as prop', () => {
    render(<Box data-testid="box" as="article" />)
    expect(screen.getByTestId('box').tagName).toBe('ARTICLE')
  })

  it('keeps a caller className next to the spacing classes', () => {
    render(<Box data-testid="box" p={4} className="app-box" />)
    expect(screen.getByTestId('box')).toHaveClass('app-box', 'teal-prop-p')
  })

  it('passes surface tokens through className and merges style', () => {
    render(<Box data-testid="box" className="teal-u-bg-surface-container" style={{ opacity: 0.5 }} />)
    const box = screen.getByTestId('box')
    expect(box.className).toContain('teal-u-bg-surface-container')
    expect(box.style.opacity).toBe('0.5')
  })
})
