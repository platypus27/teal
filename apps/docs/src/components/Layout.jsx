import { useEffect, useRef, useState } from 'react'
import { FlaskConical, Menu as MenuIcon, Moon, Palette, Search, Sun, X } from 'lucide-react'
import { GitHubIcon } from './GitHubIcon.jsx'
import { NavLink, Outlet, useLocation } from 'react-router'
import { IconButton, Sidebar, SidebarContent, SidebarHeader, SidebarItem, SidebarSection, Toaster, TooltipProvider, TopBar, TopBarActions, TopBarBrand, TopBarSearch, iconButtonVariants } from '@kryv/teal'
import { catalogGroups } from '../data/docs-module-registry.js'
import changelog from '../generated/changelog.json'
import { CommandPalette, CommandPaletteProvider, useCommandPalette } from './CommandPalette.jsx'
import { PrevNext } from './PrevNext.jsx'
import { TableOfContents } from './TableOfContents.jsx'

function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    const stored = window.localStorage.getItem('teal-theme')
    return stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    window.localStorage.setItem('teal-theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <IconButton
      label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setDark((value) => !value)}
    >
      {dark ? <Sun /> : <Moon />}
    </IconButton>
  )
}

function Header({ navOpen, setNavOpen }) {
  const { setOpen: setPaletteOpen } = useCommandPalette()
  const [modifier] = useState(() =>
    typeof navigator !== 'undefined' && /mac/i.test(navigator.userAgent) ? '⌘K' : 'Ctrl K',
  )
  return (
    <TopBar sticky>
      <TopBarBrand>
        <NavLink to="/" className="flex items-center gap-2 font-teal-headline font-extrabold lg:hidden">
          <span className="flex size-8 items-center justify-center rounded-xl bg-teal-primary text-teal-on-primary">
            <Palette className="size-4" />
          </span>
          Teal
        </NavLink>
      </TopBarBrand>
      <TopBarSearch>
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="hidden h-10 w-full max-w-sm items-center gap-2 rounded-xl border border-teal-outline-variant/40 bg-teal-surface px-3 text-sm text-teal-on-surface-variant transition hover:border-teal-outline hover:text-teal-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary lg:flex"
        >
          <Search aria-hidden="true" className="size-4" />
          <span>Search the docs...</span>
          <kbd className="ml-auto rounded border border-teal-outline-variant/50 bg-teal-surface-container px-1.5 py-0.5 font-mono text-[10px] font-semibold">
            {modifier}
          </kbd>
        </button>
      </TopBarSearch>
      <TopBarActions>
        <IconButton label="Search the docs" className="lg:hidden" onClick={() => setPaletteOpen(true)}>
          <Search />
        </IconButton>
        <ThemeToggle />
        <a
          href="https://github.com/platypus27/teal"
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub repository"
          className={iconButtonVariants({ variant: 'ghost', size: 'md' })}
        >
          <GitHubIcon className="size-5" />
        </a>
        <IconButton
          label={navOpen ? 'Close navigation' : 'Open navigation'}
          className="lg:hidden"
          onClick={() => setNavOpen((value) => !value)}
        >
          {navOpen ? <X /> : <MenuIcon />}
        </IconButton>
      </TopBarActions>
    </TopBar>
  )
}

function DocsSidebar({ navOpen, setNavOpen }) {
  const { pathname } = useLocation()
  const firstLinkRef = useRef(null)
  const active = (to, end = false) => (end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`))

  useEffect(() => {
    if (navOpen) firstLinkRef.current?.focus()
  }, [navOpen])

  return (
    <>
      {navOpen ? (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setNavOpen(false)}
        />
      ) : null}
      <Sidebar
        mode="full"
        side="left"
        aria-label="Documentation"
        className={`fixed inset-y-0 left-0 z-40 transition-transform lg:translate-x-0 ${navOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <SidebarHeader>
          <NavLink to="/" className="flex items-center gap-3" onClick={() => setNavOpen(false)}>
            <span className="flex size-9 items-center justify-center rounded-xl bg-teal-primary text-teal-on-primary">
              <Palette className="size-5" />
            </span>
            <span>
              <span className="flex items-center gap-2 font-teal-headline text-lg font-extrabold leading-none">
                Teal
                <span className="rounded-full bg-teal-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-teal-primary">
                  v{changelog.version}
                </span>
              </span>
              <span className="mt-1 block text-xs text-teal-on-surface-variant">Kryv design system</span>
            </span>
          </NavLink>
        </SidebarHeader>

        <SidebarContent>
          <SidebarSection label="Start">
            <SidebarItem ref={firstLinkRef} as={NavLink} end to="/" active={active('/', true)} onClick={() => setNavOpen(false)}>
              Getting started
            </SidebarItem>
            <SidebarItem as={NavLink} to="/foundations" active={active('/foundations')} onClick={() => setNavOpen(false)}>
              Foundations
            </SidebarItem>
            <SidebarItem as={NavLink} to="/moving-from-1x" active={active('/moving-from-1x')} onClick={() => setNavOpen(false)}>
              Moving from 1.x
            </SidebarItem>
            <SidebarItem as={NavLink} to="/changelog" active={active('/changelog')} onClick={() => setNavOpen(false)}>
              Changelog
            </SidebarItem>
          </SidebarSection>
          {catalogGroups.map((group) => (
            <SidebarSection key={group.name} label={group.name}>
              {group.modules.map((module) => (
                <SidebarItem
                  key={module.id}
                  as={NavLink}
                  to={`/modules/${module.id}`}
                  active={active(`/modules/${module.id}`)}
                  onClick={() => setNavOpen(false)}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="truncate">{module.name}</span>
                    {module.hasPlayground ? (
                      <FlaskConical aria-hidden="true" className="size-3.5 shrink-0 text-teal-primary/70" />
                    ) : null}
                  </span>
                </SidebarItem>
              ))}
            </SidebarSection>
          ))}
          <SidebarSection label="Patterns">
            <SidebarItem as={NavLink} to="/recipes" active={active('/recipes')} onClick={() => setNavOpen(false)}>
              Recipes
            </SidebarItem>
          </SidebarSection>
        </SidebarContent>
      </Sidebar>
    </>
  )
}

export function Layout() {
  const [navOpen, setNavOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    if (!navOpen) return undefined
    function onKeyDown(event) {
      if (event.key === 'Escape') setNavOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navOpen])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <CommandPaletteProvider>
      <TooltipProvider>
        <div className="min-h-screen bg-[var(--teal-surface-page)] text-teal-on-surface">
          <a
            href="#main-content"
            className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-lg bg-teal-primary px-4 py-2 font-semibold text-teal-on-primary focus:translate-y-0"
          >
            Skip to content
          </a>
          <DocsSidebar navOpen={navOpen} setNavOpen={setNavOpen} />
          <div className="lg:ml-64">
            <Header navOpen={navOpen} setNavOpen={setNavOpen} />
            <div className="flex min-h-[calc(100vh-4rem)]">
              <main id="main-content" className="min-w-0 flex-1 scroll-mt-16">
                <Outlet />
                <PrevNext />
              </main>
              <TableOfContents />
            </div>
          </div>
          <CommandPalette />
          <Toaster />
        </div>
      </TooltipProvider>
    </CommandPaletteProvider>
  )
}
