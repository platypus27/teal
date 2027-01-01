import { render, screen } from '@testing-library/react'
import { BarChart } from '../src/BarChart'
import { FloatingPanel } from '../src/FloatingPanel'
import { LazyImage } from '../src/LazyImage'
import { Progress } from '../src/LoadingState'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '../src/Resizable'
import { TextArea } from '../src/Input'
import { VirtualList } from '../src/VirtualList'

// A prop that sets a style property sets a variable and a class reads it (prop-style.ts). An inline
// declaration beats every class, so an app's class could never change the property otherwise.
// Flex, Stack, Grid, Columns, Box, Masonry, StickyHeader, ScrollArea and AppShell are in their own test files.

class QuietObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe('props that set a style property', () => {
  beforeAll(() => {
    vi.stubGlobal('IntersectionObserver', QuietObserver)
    vi.stubGlobal('ResizeObserver', QuietObserver)
  })
  afterAll(() => {
    vi.unstubAllGlobals()
  })

  it('FloatingPanel sets its width through a class and a variable', () => {
    render(
      <FloatingPanel open onOpenChange={() => {}} title="Panel" width="24rem">
        <p>Body</p>
      </FloatingPanel>,
    )
    const panel = screen.getByRole('dialog')
    expect(panel).toHaveClass('teal-prop-width')
    expect(panel.style.getPropertyValue('--teal-prop-width')).toBe('24rem')
    expect(panel.style.width).toBe('')
  })

  it('LazyImage sets its size through classes and variables', () => {
    const { container } = render(<LazyImage src="/chart.png" alt="Chart" width={320} height={180} />)
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveClass('teal-prop-width', 'teal-prop-height')
    expect(root.style.getPropertyValue('--teal-prop-width')).toBe('320px')
    expect(root.style.getPropertyValue('--teal-prop-height')).toBe('180px')
    expect(root.style.width).toBe('')
    expect(root.style.height).toBe('')
  })

  it('LazyImage sets nothing for a size it is not given', () => {
    const { container } = render(<LazyImage src="/chart.png" alt="Chart" />)
    const root = container.firstElementChild as HTMLElement
    expect(root).not.toHaveClass('teal-prop-width')
    expect(root).not.toHaveClass('teal-prop-height')
  })

  it('an autosizing TextArea stops resizing through a class', () => {
    render(<TextArea label="Bio" autosize />)
    const textarea = screen.getByRole('textbox')
    expect(textarea).toHaveClass('teal-u-resize-none')
    expect(textarea.style.resize).toBe('')
  })

  it('a chart container with a natural width limits itself through a class and a variable', () => {
    const { container } = render(<BarChart label="Sales" labels={['A']} series={[{ name: 'Sales', data: [1] }]} width={400} />)
    const root = container.querySelector('.teal-prop-max-width') as HTMLElement
    expect(root).not.toBeNull()
    expect(root.style.getPropertyValue('--teal-prop-max-width')).toBe('400px')
    expect(root.style.maxWidth).toBe('')
  })

  it('a circular Progress sets its size through classes and variables, and keeps the style of the app', () => {
    render(<Progress label="Upload" shape="circle" value={40} size={64} style={{ opacity: 0.5 }} />)
    const circle = screen.getByRole('progressbar')
    expect(circle).toHaveClass('teal-prop-width', 'teal-prop-height')
    expect(circle.style.getPropertyValue('--teal-prop-width')).toBe('64px')
    expect(circle.style.getPropertyValue('--teal-prop-height')).toBe('64px')
    expect(circle.style.width).toBe('')
    expect(circle.style.height).toBe('')
    expect(circle.style.opacity).toBe('0.5')
  })

  it('a bar Progress keeps the style of the app', () => {
    render(<Progress label="Upload" value={40} style={{ opacity: 0.5 }} />)
    expect(screen.getByRole('progressbar').style.opacity).toBe('0.5')
  })

  it('a VirtualList sets its height through a class and a variable, and keeps the style of the app', () => {
    render(<VirtualList label="Roster" items={['a', 'b']} itemHeight={20} height={120} style={{ opacity: 0.5 }} renderItem={(item) => <span>{item}</span>} />)
    const list = screen.getByRole('list', { name: 'Roster' })
    expect(list).toHaveClass('teal-prop-height')
    expect(list.style.getPropertyValue('--teal-prop-height')).toBe('120px')
    expect(list.style.height).toBe('')
    expect(list.style.opacity).toBe('0.5')
  })

  it('Resizable panels keep their size in a variable and the rest in classes', () => {
    render(
      <ResizablePanelGroup>
        <ResizablePanel defaultSize={30} data-testid="panel">
          <span>Sidebar</span>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>
          <span>Content</span>
        </ResizablePanel>
      </ResizablePanelGroup>,
    )
    const panel = screen.getByTestId('panel')
    expect(panel).toHaveClass('teal-prop-flex-basis', 'teal-u-grow-0', 'teal-u-shrink-0', 'teal-u-min-w-0', 'teal-u-min-h-0')
    expect(panel.style.getPropertyValue('--teal-prop-flex-basis')).toBe('30%')
    for (const property of ['flexGrow', 'flexShrink', 'flexBasis', 'minWidth', 'minHeight'] as const) {
      expect(panel.style[property], property).toBe('')
    }
  })
})
