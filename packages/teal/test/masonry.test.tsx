import { render, screen } from '@testing-library/react'
import { Masonry } from '../src/Masonry'

describe('Masonry', () => {
  it('flows children into two columns by default, each wrapped to stay out of column breaks', () => {
    render(
      <Masonry data-testid="masonry">
        <p>One</p>
        <p>Two</p>
      </Masonry>,
    )
    const masonry = screen.getByTestId('masonry')
    expect(masonry).toHaveClass('teal-prop-column-count', 'teal-prop-column-gap')
    expect(masonry.style.getPropertyValue('--teal-prop-column-count')).toBe('2')
    expect(masonry.style.getPropertyValue('--teal-prop-column-gap')).toBe('1rem')
    expect(screen.getByText('One').parentElement).toHaveClass('teal-u-break-inside-avoid')
  })

  it('counts columns, or sizes them when a minimum width is given', () => {
    const { rerender } = render(<Masonry data-testid="masonry" columns={3} />)
    expect(screen.getByTestId('masonry').style.getPropertyValue('--teal-prop-column-count')).toBe('3')
    rerender(<Masonry data-testid="masonry" columns={3} minColumnWidth={240} />)
    const masonry = screen.getByTestId('masonry')
    expect(masonry).not.toHaveClass('teal-prop-column-count')
    expect(masonry).toHaveClass('teal-prop-column-width')
    expect(masonry.style.getPropertyValue('--teal-prop-column-width')).toBe('240px')
    rerender(<Masonry data-testid="masonry" minColumnWidth="16rem" />)
    expect(screen.getByTestId('masonry').style.getPropertyValue('--teal-prop-column-width')).toBe('16rem')
  })

  it('maps a numeric gap to the spacing scale and passes a string through', () => {
    const { rerender } = render(<Masonry data-testid="masonry" gap={2} />)
    expect(screen.getByTestId('masonry').style.getPropertyValue('--teal-prop-column-gap')).toBe('0.5rem')
    rerender(<Masonry data-testid="masonry" gap="var(--custom-gap)" />)
    expect(screen.getByTestId('masonry').style.getPropertyValue('--teal-prop-column-gap')).toBe('var(--custom-gap)')
  })

  // An inline declaration beats every class, so a prop may not write one: the app's class has to be able to win.
  it('writes no style property of its own, and the wrappers read the gap from a class', () => {
    render(
      <Masonry data-testid="masonry" columns={3} gap={4}>
        <p>One</p>
      </Masonry>,
    )
    const masonry = screen.getByTestId('masonry')
    expect(masonry.style.columnCount).toBe('')
    expect(masonry.style.columnGap).toBe('')
    const wrapper = screen.getByText('One').parentElement as HTMLElement
    expect(wrapper.style.marginBottom).toBe('')
    expect(wrapper).toHaveClass('teal-prop-row-gap')
  })

  it('renders as another element and merges a caller class and style', () => {
    render(<Masonry data-testid="masonry" as="ul" className="app-masonry" style={{ opacity: 0.5 }} />)
    const masonry = screen.getByTestId('masonry')
    expect(masonry.tagName).toBe('UL')
    expect(masonry).toHaveClass('app-masonry')
    expect(masonry.style.opacity).toBe('0.5')
  })
})
