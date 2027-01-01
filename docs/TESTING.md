# Testing

How to run Teal's checks, tests, and builds. For release and publish
operations, see [OPERATIONS.md](OPERATIONS.md).

## Full gate

```bash
npm run verify
```

The gate runs lint, typecheck, unit tests, generated-output checks, registry
validation, both workspace builds, simulated colour-vision checks, and packed
React consumer verification. CI also runs the browser matrix and Lighthouse.

## Lint and typecheck

```bash
npm run lint       # eslint, both workspaces, zero warnings allowed
npm run typecheck  # tsc --noEmit per workspace
```

## Unit tests

```bash
npm run test:unit
```

vitest + Testing Library + jest-axe interface tests in `packages/teal/test`.
They cover component behavior, form composition, SSR, and accessibility
rules for every module.

## Colour vision

```bash
npm run build --workspace @kryv/teal
npm run check:vision
```

The check reads the default chart palette from the built package. It enforces
minimum simulated distances for adjacent chart colours and for all status
pairs in both themes. See the [palette notes](../explorations/colour-schemes/README.md)
for the measured minima and regression floors.

## Browser tests

```bash
# once, so the pinned image is local:
docker pull $(cut -d= -f2 apps/docs/scripts/playwright-image.env | tail -1)

# the suite, in the pinned environment (locally and in CI):
apps/docs/scripts/playwright-pinned.sh -- npm run test:e2e -w @kryv/teal-docs

# regenerate baselines (must happen inside the same environment):
apps/docs/scripts/playwright-pinned.sh -- npm run test:e2e -w @kryv/teal-docs -- --update-snapshots
```

Playwright suite in `apps/docs/tests` across four projects: chromium,
firefox, webkit, and mobile-chromium (Pixel 7). Screenshot baselines only
match the one pinned, digest-locked Playwright image
(`apps/docs/scripts/playwright-image.env`), which carries all four browsers
and its own fonts: run the suite through
`apps/docs/scripts/playwright-pinned.sh` on any machine, never through a
host-installed browser (`npm run test:e2e` directly still works for
non-screenshot debugging, but its renders are not the baseline
environment). The suite includes axe accessibility checks and
visual-regression coverage, with the demos in `apps/docs/src/demos/`
doubling as test fixtures — any behavior change should update or add a demo
so it is covered. Retries stay disabled: fix flakes at their cause rather
than masking them.

### A class an app passes always wins

`apps/docs/tests/app-class-wins.spec.js` goes through every export of the
package. The page `/cascade-fixtures?c=<Export>` renders the component in its
variants with an app class on every prop that takes one, and the test reads the
computed style in desktop and phone widths, light and dark, at rest, hover,
active and keyboard focus, with the app stylesheet before and after Teal's. An
export without a fixture in `apps/docs/src/fixtures` fails, so a new component
cannot skip it. A declaration Teal writes into the `style` attribute, and
that a class therefore cannot beat, fails too unless it is listed one by one,
with a reason, in `apps/docs/tests/support/app-class-wins-exemptions.js`.
The forced-colors and reduced-motion rules that stay `!important` are checked in
`app-class-wins-accessibility.spec.js`; layered apps in
`app-class-wins-layers.spec.js`, and token overrides in
`app-class-wins-tokens.spec.js`.

## Generated output

```bash
npm run check:generated
```

Fails if any checked-in generated file is stale:

- design tokens (`packages/teal/scripts/generate-tokens.mjs`)
- `apps/docs/src/generated/api.json` (props tables from react-docgen)
- `apps/docs/src/generated/changelog.json` (parsed package changelog)
- the module registry (`validate:registry` in `@kryv/teal-docs`)
- `apps/docs/public/llms.txt` and `llms-full.txt`

Regenerate everything with `npm run generate --workspace @kryv/teal-docs`
(plus `npm run generate:tokens` for tokens), then commit the results.

## Builds and package verification

```bash
npm run build        # @kryv/teal, then @kryv/teal-docs
npm run pack:verify  # dry-run npm pack + scratch React consumer install
```

`pack:verify` proves the published tarball imports and renders in a real
React consumer before anything reaches the registry.

## Continuous integration

Pull requests run the quality job, the Playwright matrix per project, and a
Lighthouse performance/accessibility audit against the built docs site.
