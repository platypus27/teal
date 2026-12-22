# Architecture Decision Records

Architecture decisions for Teal (Kryv design system, `@kryv/teal`). Each ADR
records a decision, its context, and its consequences so future changes are
made against the reasoning that shaped the codebase rather than reverse-
engineering it.

| ADR | Date | Decision |
| --- | ---- | -------- |
| [0001](0001-0.5.1-hard-break-consolidation.md) | 2026-08-14 | Ship 0.5.1 as a hard-break component consolidation |
| [0002](0002-publish-pipeline-builds-before-pack.md) | 2026-09-05 | The publish pipeline must build before packing/publishing |
| [0003](0003-authentik-theming-adapter-retirement.md) | 2026-09-05 | Retire the generated Authentik theming adapter |
| [0004](0004-class-based-theming-contract.md) | 2026-09-24 | Keep theming class-based and explicit about system preference |
| [0005](0005-esm-only-package.md) | 2026-09-24 | Ship the package as ESM-only |
| [0006](0006-react-20-ref-as-prop.md) | 2026-09-24 | Prepare for React 20 by migrating to ref-as-prop |
| [0007](0007-voxel-world-palette.md) | 2026-10-01 | Adopt the voxel-world palette for Teal 1.0 |
| [0008](0008-ecosystem-rail-brand-defaults.md) | 2026-10-03 | Home's production rail becomes the EcosystemShell default |
| [0009](0009-voxel-motifs-as-teal-module.md) | 2026-10-13 | Voxel motifs as a teal module |
| [0010](0010-named-palettes-data-palette.md) | 2026-10-23 | Named palettes layer over the theme via data-palette |
| [0011](0011-switch-off-and-disabled-treatment.md) | 2026-11-17 | Switch off-state and disabled controls follow Material 3 with forced-colors system colors |
| [0012](0012-docs-per-run-ports.md) | 2026-11-20 | Docs browser suite and dev server reserve ports per run |
| [0013](0013-pinned-playwright-image.md) | 2026-11-23 | Docs visual baselines are produced and verified in one pinned Playwright image |
| [0014](0014-mist-and-forest-palette.md) | 2026-12-22 | Mist and forest palette |
| [0015](0015-soft-depth-and-glass.md) | 2026-12-22 | Soft depth and glass |

## Adding a new ADR

Number sequentially (`NNNN-kebab-case-title.md`), copy the structure of an
existing ADR (Status / Context / Decision / Consequences), and add a row to
the table above. Superseded ADRs stay in place with their status updated.
