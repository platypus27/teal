# Teal

Kryv Labs shared React design system. Teal provides typed React modules,
semantic design tokens, compiled styles, and a documentation site with live
examples, interactive playgrounds, and generated interface tables.

Documentation: <https://teal.kryvlabs.com> — getting started, [foundations](https://teal.kryvlabs.com/foundations), [recipes](https://teal.kryvlabs.com/recipes), and the generated [changelog](https://teal.kryvlabs.com/changelog).

## Ecosystem responsibility

Home renders the shared Teal shell and product sections; Teal supplies
presentation modules, tokens, accessibility, and interaction behavior. Identity,
authorization, persistence, application status, and dangerous-action policy
stay in the consuming owner. The Home + Twinkle foundation was locally
accepted on 2026-10-25 without a Teal runtime or dependency change; its
[acceptance record](https://github.com/platypus27/home/blob/main/docs/TRACEABILITY.md#final-acceptance-at-the-final-revisions-2026-10-25) is not a Teal publication or deployment.

## Install

```bash
npm install @kryv/teal
```

Import the required module styles once in the application entrypoint:

```js
import '@kryv/teal/styles.css'
```

The optional base stylesheet applies Teal typography, body colors, selection,
and scrollbar defaults:

```js
import '@kryv/teal/base.css'
```

### Your classes win

Teal's CSS is in one cascade layer, `teal`. A class your app passes to a Teal
module (`className`, or a slot class such as `headerClassName`) beats Teal's own
class for the same property, whatever the specificity, the order of the
stylesheets, the breakpoint, or the state. Your own unlayered CSS beats Teal too,
so a reset such as `button { padding: 0 }` has to go in a lower layer. If your app
uses cascade layers, declare the order before Teal's stylesheet is imported:

```css
/* Tailwind 3: the preflight goes in a layer below Teal */
@layer tw-base, teal-base, teal;
@layer tw-base { @tailwind base; }
```

Forced-colors and reduced-motion rules are the exception: they stay important,
because they are the user's settings. See [Moving from 1.x](https://teal.kryvlabs.com/moving-from-1x)
and [ADR 0016](docs/adr/0016-an-app-class-always-wins.md).

Use modules from the package root:

```jsx
import { Button, Field, Input } from '@kryv/teal'

<Field label="Workspace name" required>
  <Input />
</Field>
<Button>Save changes</Button>
```

## Supported environment

- React 18 or 19, any package manager (npm, pnpm, yarn, bun)
- Modern ESM bundler
- Tailwind is not required to render Teal modules
- Tailwind 3 applications can extend `@kryv/teal/tailwind-preset` for semantic utility classes

Teal uses Radix internally for complex interaction behavior and Lucide for SVG
icons. Radix is not part of the public interface.

## Modules

The module catalog covers Actions, Forms, Pickers, Surfaces, Overlays,
Feedback, Navigation, Data, Charts, Layout, and Utilities. Live examples,
playgrounds, and generated interface tables live at
<https://teal.kryvlabs.com/modules>.

## Workspace

- `packages/teal`: published package - tokens, source, compiled styles, and interface tests
- `apps/docs`: documentation site - live examples, interactive playgrounds, generated interface tables, keyboard documentation, recipes, and browser tests

## Documentation

- [CONTRIBUTING.md](CONTRIBUTING.md) - contribution process, workspace layout, and the change bar
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) - workspace and package structure, docs data pipeline
- [docs/OPERATIONS.md](docs/OPERATIONS.md) - dev setup, docs site, release and publish operations
- [docs/TESTING.md](docs/TESTING.md) - how to run checks, tests, builds, and generated-output verification
- [docs/SECURITY.md](docs/SECURITY.md) - supported versions and private vulnerability reporting
- [docs/ROADMAP.md](docs/ROADMAP.md) - shipped milestones and demand-led catalog plan
- [docs/API.md](docs/API.md) - where the generated module API reference is published
- [packages/teal/CHANGELOG.md](packages/teal/CHANGELOG.md) - generated release notes for `@kryv/teal`
- [docs/archive/](docs/archive/) - superseded plans and specs, kept for reference

## Development

```bash
npm install
npm run verify
```

`npm run verify` runs lint, typecheck, unit tests, generated-output checks,
both workspace builds, colour-vision checks, and packed React consumer
verification. Pull requests also run the four Playwright projects and
Lighthouse in CI.

Run the documentation site locally:

```bash
npm run dev --workspace @kryv/teal-docs
```

Build and serve it with Docker:

```bash
docker compose up --build
```

The site is available at `http://localhost:8087`. The container restarts
automatically (`restart: unless-stopped`), so the docs stay up across reboots.
In production the container sits behind the Traefik reverse proxy, which serves
it publicly at <https://teal.kryvlabs.com> with a Cloudflare-issued TLS
certificate.

## Release policy

The default light theme pairs white cards with a mist-blue canvas and forest
green actions. The dark theme uses deep green surfaces and mint actions.
Secondary slate blue communicates information, and categorical charts use the
five product accents. Theme and palette preferences continue to use the same
public tokens and provider API.

The repository package baseline is 1.2.0. Home's accepted foundation uses
Teal 1.2.0; the separate 1.3.0 palette preparation is not a published release
claim and is not required by that milestone. Releases use Changesets and
generated release notes. Product-specific status
mappings, persistence, data queries, and domain language stay in consuming
applications.

## License

MIT - Copyright (c) 2026 Kryv Labs
