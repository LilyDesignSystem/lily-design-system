# Architecture

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Lily™ is a monorepo holding a canonical 674-component catalog and tools, plus 278 `lily-design-system-*` subprojects — 10 web headless libraries (8 full-catalog with Solid, Web Components at its full achievable scope, Alpine.js), their 10 national identifier add-ons (`-headless-identifiers`, 2026-11-18), 9 web + 2 native example apps, 202 helper packages (one top-level subproject each), 3 native mobile libraries (Swift, Kotlin, .NET MAUI), 4 framework-neutral packages (`@lilydesignsystem/core`, `@lilydesignsystem/themes`, `@lilydesignsystem/locale-translations`, `@lilydesignsystem/pattern-testers`), and 38 Claude Skill packages — together with the `lilydesignsystem.github.io` docs site. Packages publish from this monorepo; only the docs site and Swift export repo are pushed to separate repositories.

## Scope

This topic covers the monorepo directory layout, the 231 implementation subprojects, the themes package, the locale-translations package, docs site and skills, the monorepo publishing model (the subtree mirrors were retired 2026-10-10) and multi-forge remote fan-out, and the required files per subproject and per component directory.

It does not cover the vision or scope split (see [overview](../overview/index.md)), the catalog contents and naming (see [components](../components/index.md)), or the listing/scaffold/sync/test scripts in detail (see [tooling](../tooling/index.md)).

## Principles and rules

- The repository root holds the **canonical catalog and tools**; subprojects hold framework-specific implementations.
- `AGENTS.md` and `AGENTS/*.md` at the repo root are **canonical**; `bin/sync` rsyncs them into each subproject (rsync, not symlinks — a copy stays correct when a subproject is packaged or copied out on its own).
- Every subproject is a directory of this monorepo; packages publish from here (see [trusted-publishing](../trusted-publishing/index.md) § Monorepo publishing). Until 2026-10-10 each subproject was also its own public `git subtree` repository; those mirrors were deleted, and only the docs site (`lilydesignsystem.github.io`, GitHub Pages) is still pushed to a repository of its own, by `make publish-github-pages`.
- Every subproject and every component directory must carry the **required files** below; `bin/test` verifies their presence.
- `README.md` is always a **symlink to `index.md`**.

## Monorepo directory layout

```
lily-design-system/                              ← canonical catalog + tools
├── AGENTS.md, AGENTS/*.md                       ← modular reference docs (AGENTS.md is the single AI file; CLAUDE.md was retired 2026-09-19)
├── components.tsv                               ← canonical 674-component list
├── components/{slug}/                           ← per-component docs (674 dirs: index.md, README.md → index.md, AGENTS.md, spec/index.md)
├── component-variants.json                      ← curated extra demo states (bin/generate-examples)
├── css-style-sheet-template.css                 ← class-hook stylesheet template
├── themes/                                      ← 74 reference theme stylesheets (+ tokens/)
├── bin/                                         ← scaffolding, listing, sync, generators, test, publish
├── spec/index.md, spec/{topic}/index.md         ← spec + modular topic docs
├── lily-design-system-{framework}-headless/     ← 10 web headless libraries: html, svelte, react, vue, angular, blazor, nunjucks, web-components, alpine, solid
├── lily-design-system-{framework}-headless-identifiers/ ← 10 national-identifier add-ons (188 national identifier components each)
├── lily-design-system-{framework}-{package}/    ← 202 helper packages, one subproject each (bin/list-helper-packages <framework>)
├── lily-design-system-html-css-js-examples/     ← examples: vanilla HTML+CSS+JS
├── lily-design-system-svelte-sveltekit-examples/ ← examples: SvelteKit
├── lily-design-system-react-next-examples/      ← examples: Next.js
├── lily-design-system-vue-nuxt-examples/        ← examples: Nuxt.js
├── lily-design-system-angular-examples/         ← examples: Angular + Analog.js
├── lily-design-system-blazor-web-examples/      ← examples: Blazor Web
├── lily-design-system-nunjucks-eleventy-examples/ ← examples: Nunjucks + Eleventy
├── lily-design-system-alpine-examples/          ← examples: Alpine.js (static site)
├── lily-design-system-solid-examples/           ← examples: Solid (Vite SPA)
├── lily-design-system-{swift,kotlin,maui}/      ← 3 native mobile libraries (+ swift-examples, maui-examples)
├── lily-design-system-core/                     ← @lilydesignsystem/core (npm, not yet published): logic the helpers share, built from shared/
├── lily-design-system-themes/                   ← @lilydesignsystem/themes (npm): packages the root themes/
├── lily-design-system-locale-translations/      ← @lilydesignsystem/locale-translations (npm): label packs, zone names, locale data
├── lily-design-system-pattern-testers/          ← @lilydesignsystem/pattern-testers (npm): APG pattern testers
├── lily-design-system-*-skill/                  ← 38 Claude Skill packages & task playbooks (see agent-skills)
└── lilydesignsystem.github.io/                  ← the docs site (SvelteKit, GitHub Pages)
```

## The 231 implementation subprojects

[subprojects.tsv](../../subprojects.tsv) lists every subproject once: kind, framework, registry, published name and the subprojects it
depends on. `bin/generate-subprojects` writes it from the directories and their manifests, so a new subproject needs no other edit; read
it instead of matching directory names (P107-T7).

| Framework | Headless library                           | Example app                                     |
| --------- | ------------------------------------------ | ----------------------------------------------- |
| HTML      | `@lilydesignsystem/html-headless`          | `lily-design-system-html-css-js-examples`       |
| Svelte    | `@lilydesignsystem/svelte-headless`        | `lily-design-system-svelte-sveltekit-examples`  |
| React     | `@lilydesignsystem/react-headless`         | `lily-design-system-react-next-examples`        |
| Solid     | `@lilydesignsystem/solid-headless`         | `lily-design-system-solid-examples`             |
| Vue       | `@lilydesignsystem/vue-headless`           | `lily-design-system-vue-nuxt-examples`          |
| Angular   | `@lilydesignsystem/angular-headless`       | `lily-design-system-angular-examples`           |
| Blazor    | `LilyDesignSystem.Blazor.Headless` (NuGet) | `lily-design-system-blazor-web-examples`        |
| Nunjucks  | `@lilydesignsystem/nunjucks-headless`      | `lily-design-system-nunjucks-eleventy-examples` |
| Alpine.js | `@lilydesignsystem/alpine-headless`        | `lily-design-system-alpine-examples`            |

Each headless library has a national identifiers add-on beside it, `lily-design-system-{framework}-headless-identifiers`
(npm `@lilydesignsystem/{framework}-headless-identifiers`, NuGet `LilyDesignSystem.Blazor.Headless.Identifiers`), holding
the 188 national personal identifier components the headless library no longer ships (2026-11-18,
[headless-identifiers](../headless-identifiers/index.md)).

Headless libraries ship unstyled, accessible components; example apps demonstrate them with a full stylesheet and the three required routes (see [examples](../examples/index.md)).

An 8th headless library sits outside the pairs: `@lilydesignsystem/web-components-headless` (added 2026-09-03, reached its full achievable scope 2026-09-06) ships 639 of the 674 components as native custom elements with no framework runtime and no example app — the other 35 (30 table sub-elements and 5 interactive `*ListItem` families) are permanently excluded by a real architectural limitation, not open backlog. Its own `spec/index.md` records the architecture decisions (autonomous custom elements over customized built-ins, light-DOM-only) and the exact scope.

A 9th headless library, `@lilydesignsystem/alpine-headless` (added 2026-10-21, first published 0.1.0 on 2026-11-14), ships all 674 components as annotated HTML snippets (`components/{slug}.html`) plus one Alpine.js plugin that owns state and keyboard behaviour: 488 are static markup and 83 have hand-written `Alpine.data` behaviour. It has its own example app, `lily-design-system-alpine-examples` (a static site: every component with a live demo, plus a page per helper), and six helpers, `alpine-data-grid`, `alpine-kanban-board`, `alpine-calendar`, `alpine-gantt-chart`, `alpine-markdown-editor` and `alpine-org-editor`, each a subset of its Svelte reference (its `spec/index.md` lists what is built and what is not); `bin/check-port-parity` compares them with Svelte. There are no Alpine pickers yet, and the headless package is not yet wired into `bin/check-coverage`, `bin/check-class-names`, `bin/publish-headless` or `bin/smoke-packages`.

## Helper packages

Every framework's helpers are top-level subprojects, one per package (`lily-design-system-{framework}-{package}`). Each
of the nine full-helper frameworks (Svelte, React, Vue, Angular, HTML, Web Components, Nunjucks, Blazor, Solid) ships the same 21 packages
(`bin/list-helper-packages <framework>`):

- the twelve `*-picker` helpers: theme, locale, text-size, motion, share, search, link, menu, settings, time-zone,
  date-time, and color;
- `picker-bar`, which composes link, search, theme, locale, the optional time-zone, text-size and share pickers;
- the grid-like helpers `data-grid`, `kanban-board`, `calendar` and `gantt-chart`, and `filter` (a filter builder);
- `markdown-editor` and `org-editor` (added 2026-10-24): a textarea with a toolbar that writes Markdown or Emacs Org text;
- `locale-translations`: the label packs, CLDR zone names and locale data for that framework.

That is 189 packages; Nunjucks adds `nunjucks-listbox-behavior` (190), and Alpine.js ships six (196); `record-editor` in Svelte, React, Vue, Solid, Angular and Web Components makes 202 helper packages in all. The
framework-neutral `lily-design-system-core`, `lily-design-system-locale-translations`, `lily-design-system-pattern-testers`, and `lily-design-system-themes` packages are counted
separately. See [helpers](../helpers/index.md).

Every framework's helpers are one top-level subproject per package instead of one catalog (Svelte first, the other seven the same day, 2026-10-10; see [helpers](../helpers/index.md#where-the-helpers-live)). For Svelte: `lily-design-system-svelte-data-grid` moved out of `lily-design-system-svelte-helpers` on 2026-10-09, the other fourteen on 2026-10-10, and the catalog was deleted ([list](../helpers/index.md#svelte-helper-packages)). Each has its own `package.json` devDependencies, `pnpm-lock.yaml`, vite/vitest config, `build.js` and `AGENTS/`; depends on `@lilydesignsystem/svelte-headless` and, for `picker-bar`, `gantt-chart` and `calendar`, on sibling packages, all resolved in local dev/test from their built `dist/`; is built in the order `bin/list-helper-packages svelte` prints; and is published by `bin/publish-helpers` and tested by the CI `helper-packages` job.

The root `themes/` directory ships 74 reference theme stylesheets (NHS England/Scotland/Wales patient and practitioner variants, GOV.UK GDS, USWDS, Adobe Spectrum, Mozilla Protocol, Ant Design, Atlassian, Excel, Fluent, GitHub Primer, IBM Carbon, Linear, Notion, Salesforce, SAP Fiori, Vercel, and general-purpose light/dark themes) that target the Lily class hooks and pair with the `theme-picker` helper. See [theme](../theme/index.md).

## Source hosting

The monorepo is the only source repository. Until 2026-10-10 each subproject was also its own public `git subtree` repository; those mirrors were deleted, and only the docs site (`lilydesignsystem.github.io`, GitHub Pages) is still pushed to a repository of its own, by `make publish-github-pages`. The monorepo's `origin` fans out to **three forges** — GitHub, GitLab, and CodeFloe (<https://codefloe.com/LilyDesignSystem>, which replaced Codeberg on 2026-12-23) — under the `LilyDesignSystem` organisation:

```
origin  fetch: git@github.com:LilyDesignSystem/lily-design-system.git
origin  push : git@github.com:LilyDesignSystem/lily-design-system.git
origin  push : git@gitlab.com:LilyDesignSystem/lily-design-system.git
origin  push : git@codefloe.com:LilyDesignSystem/lily-design-system.git
```

Packages are published from this repository to npm and NuGet; see [trusted-publishing](../trusted-publishing/index.md) § Monorepo publishing.

## Required files per subproject

| File            | Purpose                                                                    |
| --------------- | -------------------------------------------------------------------------- |
| `index.md`      | Human-readable overview                                                    |
| `README.md`     | Symlink to `index.md`                                                      |
| `AGENTS.md`     | AI coding help; loads modular `AGENTS/*.md`                                |
| `spec/index.md` | Spec-driven plan + tasks (replaces the older split `plan.md` / `tasks.md`) |

## Required files per component directory

Every `components/{slug}/` directory (674 of them) carries:

| File            | Purpose                                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------------------- |
| `index.md`      | Component docs (description, usage, props, ARIA, keyboard, references, "When to Use" / "When Not to Use") |
| `README.md`     | Symlink to `index.md`                                                                                     |
| `AGENTS.md`     | Canonical metadata (HTML tag, ARIA, keyboard, props)                                                      |
| `spec/index.md` | Per-component spec-driven plan + tasks (replaces the older split `plan.md` / `tasks.md`)                  |

## Acceptance criteria

- [x] All 10 headless libraries and 9 web example apps exist at the documented paths.
- [x] `@lilydesignsystem/web-components-headless` exists at the documented path and its `spec/index.md` states its final (2026-09-06: 456/491; 626/661 as of 2026-10-25 — the full achievable scope) accounting.
- [x] Helper packages exist across all ten web frameworks, one top-level subproject each (202 helper packages in all; the per-framework catalogs were dissolved into them 2026-10-10).
- [x] All 661 component directories carry the required component files (`index.md`, `README.md` symlink, `AGENTS.md`, `spec/index.md`; `CLAUDE.md` was retired 2026-09-19).
- [x] Every subproject carries `index.md`, `README.md` symlink, `AGENTS.md`, and spec/plan/tasks.
- [x] `AGENTS.md` / `AGENTS/*.md` are canonical at the root and rsynced (not symlinked) into subprojects.
- [x] Retired 2026-10-10: subprojects are no longer pushed to standalone repositories; the mirrors were deleted and `bin/git-subtree-push` removed. Only the docs site is still a subtree, pushed by `make publish-github-pages`.
- [x] The monorepo's `origin` fans out to GitHub, GitLab, and CodeFloe on push. (Per-subproject remotes and their partial fan-out were retired with the subtree mirrors, 2026-10-10.)
- [x] `bin/test` passes against the repository, all components, and all subprojects.

## Related topics

- [overview](../overview/index.md) — vision, layers, scope, key facts
- [codebase-review](../codebase-review/index.md) — what the layout costs today, measured 2026-12-30, and the advice
- [tooling](../tooling/index.md) — listing, scaffolding, generator, sync, check and publish scripts
- [components](../components/index.md) — the canonical catalog and naming conventions
- [helpers](../helpers/index.md) — the helper packages, one top-level subproject each
- [frameworks](../frameworks/index.md) — per-framework implementation notes
- [testing](../testing/index.md) — `bin/test` and per-framework test suites
- [monorepo-github-pages](../monorepo-github-pages/index.md) — the docs
  site's platform-dictated export name and local sibling clone

## Sources

- [spec/index.md](../index.md) — §3 Architecture, §9 Tooling, §14 Tracking
- [AGENTS.md](../../AGENTS.md)
- [AGENTS/lily.md](../../AGENTS/lily.md)

---

Lily™ and Lily Design System™ are trademarks.
