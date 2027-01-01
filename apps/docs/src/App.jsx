import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { Spinner } from '@kryv/teal'
import { Layout } from './components/Layout.jsx'

const HomePage = lazy(() => import('./pages/HomePage.jsx').then((module) => ({ default: module.HomePage })))
const FoundationsPage = lazy(() =>
  import('./pages/FoundationsPage.jsx').then((module) => ({ default: module.FoundationsPage })),
)
const MovingPage = lazy(() => import('./pages/MovingPage.jsx').then((module) => ({ default: module.MovingPage })))
const ChangelogPage = lazy(() =>
  import('./pages/ChangelogPage.jsx').then((module) => ({ default: module.ChangelogPage })),
)
const ModulePage = lazy(() => import('./pages/ModulePage.jsx').then((module) => ({ default: module.ModulePage })))
const RecipesPage = lazy(() => import('./pages/RecipesPage.jsx').then((module) => ({ default: module.RecipesPage })))
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.jsx').then((module) => ({ default: module.NotFoundPage })),
)
const VisualQaPage = lazy(() =>
  import('./pages/VisualQaPage.jsx').then((module) => ({ default: module.VisualQaPage })),
)
const ShowcasePage = lazy(() =>
  import('./pages/ShowcasePage.jsx').then((module) => ({ default: module.ShowcasePage })),
)
const OverlayLayeringPage = lazy(() =>
  import('./pages/OverlayLayeringPage.jsx').then((module) => ({ default: module.OverlayLayeringPage })),
)
const SurfaceScenesPage = lazy(() =>
  import('./pages/SurfaceScenesPage.jsx').then((module) => ({ default: module.SurfaceScenesPage })),
)
const CascadeFixturesPage = lazy(() =>
  import('./pages/CascadeFixturesPage.jsx').then((module) => ({ default: module.CascadeFixturesPage })),
)

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner size="lg" />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route
        path="visual-qa"
        element={
          <Suspense fallback={<PageLoader />}>
            <VisualQaPage />
          </Suspense>
        }
      />
      <Route
        path="showcase"
        element={
          <Suspense fallback={<PageLoader />}>
            <ShowcasePage />
          </Suspense>
        }
      />
      <Route
        path="overlay-layering"
        element={
          <Suspense fallback={<PageLoader />}>
            <OverlayLayeringPage />
          </Suspense>
        }
      />
      <Route
        path="surface-scenes"
        element={
          <Suspense fallback={<PageLoader />}>
            <SurfaceScenesPage />
          </Suspense>
        }
      />
      <Route
        path="cascade-fixtures"
        element={
          <Suspense fallback={<PageLoader />}>
            <CascadeFixturesPage />
          </Suspense>
        }
      />
      <Route element={<Layout />}>
        <Route
          index
          element={
            <Suspense fallback={<PageLoader />}>
              <HomePage />
            </Suspense>
          }
        />
        <Route
          path="moving-from-1x"
          element={
            <Suspense fallback={<PageLoader />}>
              <MovingPage />
            </Suspense>
          }
        />
        <Route
          path="foundations"
          element={
            <Suspense fallback={<PageLoader />}>
              <FoundationsPage />
            </Suspense>
          }
        />
        <Route
          path="changelog"
          element={
            <Suspense fallback={<PageLoader />}>
              <ChangelogPage />
            </Suspense>
          }
        />
        <Route
          path="modules/:moduleId"
          element={
            <Suspense fallback={<PageLoader />}>
              <ModulePage />
            </Suspense>
          }
        />
        <Route
          path="recipes"
          element={
            <Suspense fallback={<PageLoader />}>
              <RecipesPage />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <Suspense fallback={<PageLoader />}>
              <NotFoundPage />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  )
}
