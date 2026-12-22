import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { ActionBar } from '../src/ActionBar'
import { AnchorNav } from '../src/AnchorNav'
import { BottomNav, BottomNavItem } from '../src/BottomNav'
import { BulkActionBar } from '../src/BulkActionBar'
import { Dock, DockItem } from '../src/Dock'
import { FloatingPanel } from '../src/FloatingPanel'
import { FloatingToolbar } from '../src/FloatingToolbar'
import { SettingsShell } from '../src/SettingsShell'
import { SubNav, SubNavItem } from '../src/SubNav'
import { Toolbar } from '../src/Toolbar'

const glass = (root: ParentNode) => Array.from(root.querySelectorAll('.teal-glass'))

describe('bars and floating tools (ADR-0015)', () => {
  it.each<[string, ReactElement, string[]]>([
    ['BottomNav', <BottomNav><BottomNavItem icon="i" label="Home" active /></BottomNav>, ['teal-glass-bar']],
    ['ActionBar, sticky', <ActionBar sticky>Save</ActionBar>, ['teal-glass-bar']],
    ['Dock', <Dock />, []],
    ['FloatingToolbar', <FloatingToolbar />, ['teal-glass-thick']],
    ['FloatingPanel', <FloatingPanel defaultOpen title="Help">Body</FloatingPanel>, ['teal-glass-thick']],
  ])('%s floats over content, so it is glass', (_name, element, extra) => {
    const { container } = render(element)
    const layers = glass(container)
    expect(layers).toHaveLength(1)
    expect(layers[0]).toHaveClass('teal-glass', ...extra)
    expect(layers[0]?.className).not.toMatch(/teal-u-(bg|shadow|backdrop)-/)
  })

  it.each<[string, ReactElement]>([
    ['ActionBar', <ActionBar>Save</ActionBar>],
    ['Toolbar', <Toolbar aria-label="Editor" />],
    ['BulkActionBar', <BulkActionBar count={2} />],
    ['SubNav', <SubNav><SubNavItem href="#" active>General</SubNavItem></SubNav>],
    ['AnchorNav', <AnchorNav items={[{ id: 'a', label: 'General' }]} />],
    ['SettingsShell', <SettingsShell title="General" sections={[]}>Body</SettingsShell>],
  ])('%s sits in the page, so it is solid', (_name, element) => {
    const { container } = render(element)
    expect(glass(container)).toHaveLength(0)
  })

  it('labels dock items in the tooltip material', () => {
    render(<Dock><DockItem icon="i" label="Mail" /></Dock>)
    expect(screen.getByText('Mail')).toHaveClass('teal-glass-inverse')
  })
})
