# 0013. Docs visual baselines are produced and verified in one pinned Playwright image

Date: 2026-11-23

## Status

Accepted

## Context

The docs browser suite's `toHaveScreenshot` baselines only matched the
machine that captured them. A developer running the suite on their own
machine rendered different pixels from CI: different OS fonts and
fontconfig, a different Chromium build (a host install versus the runner's
`npx playwright install`), and host timezone and locale. The suite papered
over this with per-test `maxDiffPixels` allowances, CI-only retries, and
comments treating cross-machine raster drift as a fact of life, and a host
without webkit or firefox installed could not run the matrix at all.

Kryv Home fixed the same class of bug on 2026-11-23: every visual gate runs
in one digest-pinned `mcr.microsoft.com/playwright` image, locally and in
CI, through one wrapper script, with baselines regenerated inside that same
image (home `scripts/playwright-pinned.sh`, `scripts/playwright-image.env`).

## Decision

- `apps/docs/scripts/playwright-image.env` pins `PLAYWRIGHT_VERSION` and a
  digest-locked `mcr.microsoft.com/playwright` image. The version must
  equal the locked `@playwright/test` devDependency (the image carries that
  exact Playwright's browsers); the digest pins the image bytes. Teal pins
  Playwright 1.62.0, whose image ships Node 24.18.0, inside Teal's engines
  range (`>=24.15.0 <25`); the newer 1.65.x image ships Node 26, outside it,
  so CI mounts the runner's Node 24.
- `apps/docs/scripts/playwright-pinned.sh` runs any command in that image:
  the repository is mounted at the same absolute path, files are written as
  the calling user, `TZ=UTC` and `LANG`/`LC_ALL=C.UTF-8` pin locale and
  timezone, and on GitHub Actions the runner's Node (the engines version)
  is mounted read-only. For local parity with CI, set
  `TEAL_PLAYWRIGHT_NODE_DIR` to the absolute path of a portable Linux
  Node 24 distribution containing `bin/node` and `bin/npm`. The wrapper
  refuses to run when the installed
  `@playwright/test` differs from the pinned version.
- Every run of the docs browser suite, locally and in CI, goes through the
  wrapper; CI's browser job no longer installs browsers on the runner. CI
  mounts the runner's Node exactly as Home does.
- Baselines are regenerated only inside the image
  (`... playwright-pinned.sh -- npm run test:e2e -w @kryv/teal-docs -- --update-snapshots`).
  Playwright's config also pins `timezoneId: 'UTC'` and `locale: 'en-US'`
  on the context so even a direct host run renders dates and locale text
  identically.
- Retries stay disabled (`retries: 0`). A retry in a reproducible
  environment can only mask a real failure; flakes are fixed at their cause.
  Thresholds are never loosened to absorb a drift. The suite runs two
  workers with a 15s expect window: the pinned image renders through
  SwiftShader, and four parallel software-rendered pages push first paint
  past the default 5s window (Kryv Home uses the same numbers for the same
  reason).
- `apps/docs/scripts/playwright-pinned.test.mjs` guards the pin (digest
  form, lockfile agreement), the wrapper's docker invocation, and the CI
  wiring, so the pin cannot silently rot.

## Consequences

- One baseline set serves every machine: a developer's laptop, a shared
  host, and any CI runner render identical pixels, so a baseline diff means
  the UI changed, full stop.
- Moving Playwright means updating the version, the image digest, and the
  `@playwright/test` devDependency together, then regenerating every
  baseline in the image and reviewing the diffs.
- First container run on a machine pulls the image. Docker caches those
  bytes by digest for later runs.

## Playwright 1.65 is not adopted yet

Playwright 1.65.0 through 1.65.2 ship a Firefox build (revision 1572) that
crashes the page when `ariaLabelledByElements` is read from both the page
and Playwright's isolated world (Mozilla bug 2090055; Playwright issues
43967 and 44135). Teal's accessibility test scans a page with axe-core,
which reads it in the page, after Playwright's role locators have read it in
the isolated world, so the Firefox project failed with `Page crashed` on the
modules whose markup uses `aria-labelledby` (slider, meter,
password-strength-meter): 7 crashes in 90 runs on 1.65.1, 0 in 90 runs on
1.62.0, with the same axe-core 4.14.1. The fix is in Firefox build 1575 and
later, which no stable Playwright release carries yet. Stay on 1.62.0 and
move to the first stable release whose Firefox build is 1575 or newer
(1.66 expected), regenerating the baselines in its image. Dependabot
ignores both Playwright packages for this reason and because a bump must
move the version, the image digest, and the baselines together.
