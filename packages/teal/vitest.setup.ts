import * as domMatchers from '@testing-library/jest-dom/matchers'
import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers'
import { toHaveNoViolations } from 'jest-axe'
import { expect } from 'vitest'

// Attach matchers to this workspace's Vitest instance in every npm layout.
expect.extend({ ...domMatchers, ...toHaveNoViolations })

declare module 'vitest' {
  interface Assertion<R, T> extends TestingLibraryMatchers<T, R> {
    toHaveNoViolations(): void
  }
  interface AsymmetricMatchersContaining extends TestingLibraryMatchers<unknown, unknown> {
    toHaveNoViolations(): void
  }
}

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock

if (!HTMLElement.prototype.hasPointerCapture) {
  HTMLElement.prototype.hasPointerCapture = () => false
  HTMLElement.prototype.setPointerCapture = () => undefined
  HTMLElement.prototype.releasePointerCapture = () => undefined
}

if (!HTMLElement.prototype.scrollIntoView) {
  HTMLElement.prototype.scrollIntoView = () => undefined
}
