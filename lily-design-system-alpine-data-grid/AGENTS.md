# Lily Design System™ — Alpine.js DataGrid

@AGENTS/lily.md
@AGENTS/theme.md
@AGENTS/responsive.md
@AGENTS/components.md
@AGENTS/accessibility.md
@AGENTS/internationalization.md
@AGENTS/headless.md
@AGENTS/helpers.md
@AGENTS/examples.md
@AGENTS/citations.md
@AGENTS/nhs-uk-design-system-references.md

## Metadata

- **Package**: @lilydesignsystem/alpine-data-grid
- **Version**: 0.1.0
- **Created**: 2026-10-21
- **License**: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B or contact us for more
- **Contact**: Joel Parker Henderson (joel@joelparkerhenderson.com)

## Overview

A headless Alpine.js data grid: sort, filter, selection, pagination, column visibility, APG grid keyboard navigation and export — a subset of the Svelte reference.

Alpine helpers are TypeScript (type-checked with TypeScript 7), built with tsup and rollup-plugin-dts: a plugin registering `Alpine.data("…")`, plus `snippet.html`, the markup that
uses it. Svelte is the canonical contract ([spec/helpers](../spec/helpers/index.md)); this package implements the subset its
`spec/index.md` lists and says plainly what is not built.

## Rules

- Headless: no CSS, no text, no icons. Every user-facing string is a `labels.*` value; a label's presence shows the control it names.
- Shared pure modules (`search-text`, `grid-navigation`, `export-data`, `direction`, …) are copies of `shared/`; edit `shared/` and run `bin/sync-shared-modules`.
- Do not add a prop here that the Svelte helper does not have; ports follow Svelte.

## Commands

- `pnpm install`, `pnpm test` (25 tests), `pnpm build`.
