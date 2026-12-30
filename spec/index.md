# Lily Design System™ — Specification

Living, comprehensive specification for the Lily Design System. The `spec/`
directory is the single source of truth for spec-driven development: this
file (`spec/index.md`) is the entry point, and one `spec/{topic}/index.md`
per topic deepens each area. It supersedes the prior single-file `spec.md`
and the older `plan.md` / `tasks.md` split, and consolidates: goal, scope,
architecture, design principles, component catalog, naming conventions,
composition patterns, documentation requirements, acceptance criteria,
status, and roadmap.

Conventions used in this document:

- "Component" = one entry in the canonical catalog (`components.tsv`).
- "Slug" = kebab-case identifier (e.g., `breadcrumb-list-item`).
- "Name" = PascalCase identifier (e.g., `BreadcrumbListItem`).
- "Headless subproject" = a framework library shipping unstyled, accessible components.
- "Example subproject" = a framework app demonstrating components with full styling.
- "Consumer" = the application or library that depends on a Lily™ headless package.

The companion AGENTS files (`AGENTS.md`, `AGENTS/*.md`) are the modular reference docs
that AI coding agents and humans should read; this spec links to and binds together
those references rather than duplicating them in full.

## Topics

Each topic below is a standalone deep-dive that reorganises and expands this
file's contents into focused, cross-linked references for humans and AI
coding agents.

- [overview](overview/index.md): Vision, scope, the headless vs. example layers, key facts.
- [architecture](architecture/index.md): Monorepo layout, the 231 implementation subprojects, `themes/`, source hosting, required files.
- [headless](headless/index.md): Headless design rules: semantic markup, class hooks, rest-props, behaviour boundaries, zero CSS.
- [accessibility](accessibility/index.md): WCAG 2.2 AAA target, WAI-ARIA APG patterns, ARIA reference table, axe-core baselines.
- [internationalization](internationalization/index.md): No hardcoded strings, stable text-prop names, locale-aware props, RTL/bidi, and the docs site's locale routes (`<language>-<region>` directories, browser-language redirect).
- [theme](theme/index.md): Token shape, `--theme-*` custom properties, `data-theme` variants, the headless forbidden-list.
- [components](components/index.md): The 674-component catalog, suffix→element mapping, name patterns, composition, per-component docs.
- [examples](examples/index.md): Example apps, the three required routes, NHS reference styling, demo render mechanisms.
- [tutorials](tutorials/index.md): The docs site's tutorials, and the three project tutorials that build a small patient summary viewer, electronic patient record and patient administration system, checked by `bin/check-tutorials`.
- [tooling](tooling/index.md): The `bin/` scripts, the rsync sync model, `bin/test` verification.
- [monorepo-github-pages](monorepo-github-pages/index.md): Publishing the docs site via git subtree to a read-only sibling export repo (the one subtree left).
- [homepage](homepage/index.md): The docs site's home page: the hero, then exactly six tile cards (1×6, 2×3, 3×2 or 6×1), the column rules, the proposed six, and today's gap.
- [testing](testing/index.md): Per-framework test suites, coverage floors for shared modules, all 18 Vitest/Blazor headless and identifier catalogs and all 202 helper packages (221 packages total), Storybook, Playwright, benchmark controls, axe and responsive checks.
- [frameworks](frameworks/index.md): The seven framework pairs (plus the unpaired, Web Components catalog), per-framework file shapes and idioms, the copy-pattern.
- [headless-improvements](headless-improvements/index.md): Research note: what the helpers gained that the `*-headless` libraries should own — table-part props, a grid keyboard primitive, a shared core, unused headless components.
- [helpers](helpers/index.md): The helper packages (one top-level subproject each): the 11 pickers and `picker-bar`, the [data grid](helpers/index.md#data-grid-contract), the [Kanban board](helpers/index.md#kanban-board-contract), the [Gantt chart](helpers/index.md#gantt-chart-contract), the [calendar and its event placement rules](helpers/index.md#calendar-contract), other grid-like helpers and editors, their contracts, manifests, tooltips, and publish pipeline.
- [record-editor](record-editor/index.md): The record editor helper: the fields of one record in a form, a local draft that returns only what changed, validation, and a modal or side-panel dialog; the 1.0 contract.
- [link-picker](link-picker/index.md): The link-picker button / disclosure-of-links HTML contract: a home icon opening the page links the app defines; leftmost in `picker-bar`.
- [menu-picker](menu-picker/index.md): The menu-picker button / disclosure-panel HTML contract: a hamburger icon opening a dropdown of whatever the app provides.
- [settings-picker](settings-picker/index.md): The settings-picker contract: the same control with a cog icon.
- [theme-picker](theme-picker/index.md): The theme-picker button / listbox / option HTML contract, contrast SVG icon, tooltip; `variant="select"` opt-in.
- [locale-picker](locale-picker/index.md): The locale-picker button / listbox / option HTML contract, globe SVG icon, tooltip.
- [text-size-picker](text-size-picker/index.md): The text-size-picker button / listbox / option HTML contract, "A" SVG icon, the seven-step size scale.
- [motion-picker](motion-picker/index.md): The motion-picker button / listbox / option HTML contract, pause SVG icon, the unconditional `prefers-reduced-motion` default.
- [share-picker](share-picker/index.md): The share-picker button / disclosure-of-links HTML contract, arrow SVG icon, no `aria-haspopup`.
- [search-picker](search-picker/index.md): The search-picker button / search-form disclosure HTML contract: magnifying-glass icon, ⏎ submit, GET to `/?<text>`.
- [date-time-picker](date-time-picker/index.md): The date-time-picker field + trigger + APG dialog HTML contract, bare glyph 📅︎ — the one picker that is a form control.
- [label-packs](label-packs/index.md): The 64 per-locale label packs for the data grid, kanban, calendar, Gantt, filter and sortable lists, their loaders (TypeScript, Nunjucks, Blazor) and the checks.
- [zone-names](zone-names/index.md): The Unicode CLDR time zone names, one pack per label-pack locale (64), their loaders in every catalog, and how the pickers use them.
- [national-identifiers](national-identifiers/index.md): The 188 national personal identifier components, normalization, validation algorithms.
- [national-identifiers-research-2026-12](national-identifiers-research-2026-12/index.md): Research of 2026-12-17 into national identifiers not yet covered, especially in Asia and Africa: coverage by region, candidates with sources, a priority order.
- [headless-identifiers](headless-identifiers/index.md): The 188 national identifier components in their own `-headless-identifiers` package per catalog (2026-11-17): the decisions, the order of work, acceptance criteria.
- [trusted-publishing](trusted-publishing/index.md): OIDC publishing to npm/NuGet, single-package dispatch, release holds and readiness checklist.
- [free-open-source-funding](free-open-source-funding/index.md): Funding channels (GitHub Sponsors live, Open Collective planned), terms, and the files that must agree.
- [special-files-for-public-repos](special-files-for-public-repos/index.md): The top-level files every subproject carries, copy-vs-generate, the sync tooling.
- [dependabot](dependabot/index.md): Repo-level security updates: grouped weekly updates and a dependency audit that fails on incomplete scans.
- [node-current-version](node-current-version/index.md): The Node 26 requirement: `engines.node` across all `package.json` files and `deploy.yml`.
- [post-quantum-cryptography](post-quantum-cryptography/index.md): Guidance on post-quantum cryptography, and [how it applies here](post-quantum-cryptography/project.md): the inventory, `bin/check-crypto-inventory` and the measured connections.
- [agent-skills](agent-skills/index.md): The directory in 64 languages links all 38 Claude Skills for end users, maintainers, nine framework families, Alpine.js, native apps and five tasks.
- [llms-json-and-llms-txt](llms-json-and-llms-txt/index.md): The root and docs-site `llms.txt`/`llms.json` AI guidance files, the llms.txt convention, and why the two pairs' links differ.
- [lessons](lessons/index.md): What Lily took from reviews of other design systems, health records and books, each a topic of planned work and what was declined.
- [roadmaps-adoption](roadmaps-adoption/index.md): An advisory blueprint for Lily and the Roadmaps apps (2026-12-16), checked against the code: three theme tiers, RecordEditor with Field's hooks, and what is already planned or done.
- [healthcare-ui](healthcare-ui/index.md): Clinical view components, formatting, patient banner rules, examples and [state transitions tested in seven web runtimes, Android Compose and SwiftUI](healthcare-ui/transitions.md).
- [responsive](responsive/index.md): Responsive CSS rules: mobile first, intrinsic sizing before breakpoints, `rem` breakpoints, logical properties, reflow at 320px and 400% zoom; the themes' current state and how each rule is checked.
- [competitive-position](competitive-position/index.md): Planned work answering COMPARE.md's "where the alternatives are stronger": the matrix, a proven Core tier, native primitives, the registry, DTCG tokens, the screen-reader matrix and a support policy.
- [visual-identity](visual-identity/index.md): Planned work from a review of visual identity principles (2026-11-01): the identity policy, brand overlays, brand versus content colour, the logo slot, font licences and the icon contract.
- [codebase-review](codebase-review/index.md): Review of the whole monorepo on 2026-12-30: repeated theme rules, shared modules and documents, releases, CI, the way in for adopters; the advice in order and the decisions it needs.
- [quality-review](quality-review/index.md): Review of the commits and specs of 2026-11-20 to 24: GitHub CI red, a wrong privacy answer, evidence narrower than its claims, a coverage flake, the release order and stale counts; with the order of work.
- [apple-swift](apple-swift/index.md): Research and advice (2026-11-22) for Lily on iOS and iPadOS: SwiftUI components with style protocols, logic shared by test vectors, SwiftPM publishing; what is declined.
- [android-kotlin](android-kotlin/index.md): Research and advice (2026-11-22) for Lily on Android: Jetpack Compose on `compose.foundation`, an optional Material 3 adapter, Maven Central publishing; what is declined.
- [dotnet-maui](dotnet-maui/index.md): Lily for .NET MAUI (2026-11-26): native controls on `Microsoft.Maui.Controls` for the mobile subset, the full catalog through Blazor Hybrid, a pure C# core shared with Blazor; what "on par" means off HTML.
- [local-ci](local-ci/index.md): Running verification and release locally rather than relying on GitHub Actions: a tiered `bin/ci`, hooks, run receipts, and the options not taken.
- [containerization-with-podman](containerization-with-podman/index.md): Clean-room Linux CI execution with rootless Podman: the multi-stage root Containerfile, `linux/amd64` parity, read-only git ingestion, and multi-session host safety.
- [citations](citations/index.md): Design systems Lily learns from, the NHS UK reference, Reuters Graphics influence.
- [history](history/index.md): The dated, per-event record of releases and fixes (moved out of this file 2026-10-06 to keep it loadable).
- [glossary](glossary/index.md): The words Lily uses for its own parts, one sentence each, the file that defines each, and the words not to use.
- [trademarks](trademarks.md): The Lily™ / Lily Design System™ marks, the first-occurrence ™ convention, the standard footer.
- [licenses](licenses/index.md): The licenses Lily is offered under (any one, at the recipient's option), the SPDX expression, and how LICENSE.md, manifests, and documentation stay consistent.

### How the topic docs are organised

Every topic doc follows the same shape:

- **Summary** — one or two sentences.
- **Scope** — what the topic covers and what it explicitly excludes.
- **Principles and rules** — the binding rules, grounded in canonical sources.
- **Detail sections** — tables, mappings, patterns, and short examples.
- **Acceptance criteria** — a checklist of what "correct/done" means.
- **Related topics** — cross-links to sibling topics.
- **Sources** — repo-relative links to the canonical files behind the topic.

---

## 1. Vision

Lily is a free, open-source design system that any team can adopt, fork, theme, or
extend. The headless layer ships semantic HTML, ARIA, focus management, and keyboard
behaviour with zero visual decisions. The example layer ships complete, styled
reference applications so adopters can see the system working end-to-end before
committing.

- **Accessible by default**: WCAG 2.2 AAA target, WAI-ARIA Authoring Practices 1.2.
- **Composable**: small components snap together into navigation, table, form, layout
  patterns.
- **Internationalisable**: every user-facing string is supplied by the consumer.
- **Worldwide, not national**: the target is every country, region and federation, not just the United States or the United Kingdom. Any standard, protocol, convention, locale or the like Lily adopts must offer equitable capabilities for countries, regions and federations worldwide. The NHS UK reference styling is a default visual reference, never a scope limit.
- **Framework-plural**: same catalog implemented across HTML, Svelte, React, Vue,
  Angular, Blazor, Nunjucks, Web Components, Alpine.js, and Solid (plus early-stage Swift, Kotlin, and .NET MAUI mobile libraries).
- **CSS-strategy-agnostic**: works with semantic CSS, utility CSS (Tailwind), or
  no CSS at all.

## 2. Scope

### In scope

- A canonical catalog of 674 components (`components.tsv`).
- Eight full-catalog headless component libraries: HTML, Svelte, React, Vue, Angular, Blazor, Nunjucks, and Solid (Angular has every Svelte prop, or a recorded reason in `bin/check-port-logic.allow.json`, since 2026-11-06) — plus native custom elements (Web Components, added 2026-09-03) at its full achievable scope: 639 of 674, the remaining 35 permanently excluded by a real architectural limitation, not backlog, and Alpine.js headless (674/674 as snippets + plugin).
- Nine web example applications: HTML+CSS+JS, SvelteKit, Next.js, Nuxt.js,
  Angular Analog, Blazor Web, Nunjucks Eleventy, Alpine.js, and Solid (plus native Swift and .NET MAUI example apps).
- A CSS style-sheet template (`css-style-sheet-template.css`) declaring every
  component class hook.
- Component documentation per component (`components/{slug}/index.md`,
  `AGENTS.md`, `spec/index.md`).
- Helper packages across ten frameworks (202 helper packages in all), one top-level subproject per
  package (since 2026-10-10) — each of the nine full-helper frameworks shipping the
  `theme-picker`, `locale-picker`, `text-size-picker`, `motion-picker`,
  `share-picker`, `search-picker`, `link-picker`, `menu-picker`, `settings-picker`, `time-zone-picker`, `date-time-picker`, and `color-picker` helpers, plus `picker-bar`, `data-grid`, `kanban-board`, `calendar`, `gantt-chart`, `filter`, `markdown-editor`, `org-editor`, and `locale-translations` (Nunjucks adds `listbox-behavior`; Alpine ships six helpers).
- A `themes/` directory of 74 ready-to-use reference theme stylesheets.
- Tooling for listing, scaffolding, syncing, and testing components across
  subprojects (`bin/`).
- Modular project documentation in `AGENTS/*.md`.

### Explicitly out of scope

- Bundled stylesheets in the headless layer.
- A CSS framework dependency (Tailwind / DaisyUI / Bootstrap).
- Data fetching, network state, persistence, or routing.
- Locale-specific formatting (consumer wires `Intl.*` or library).
- Animation choreography, transitions, motion design.
- Bundled fonts, icon sets, or imagery.
- Hardcoded user-facing strings.

## 3. Architecture

The repository root holds the canonical catalog and tools
(`components.tsv`, `css-style-sheet-template.css`, `bin/`, `spec/`,
`AGENTS/*.md`, `themes/`); 231 implementation subprojects hang off it —
8 full-catalog headless libraries (Solid since 2026-11-17), 1 headless library at its full
achievable scope (Web Components, 639/674), 1 Alpine.js headless library
(674/674 as markup snippets plus one plugin; added 2026-10-21), and since 2026-11-18 each headless library ships the
486 core components while its 188 national personal identifier components are a separate add-on package (10
`-headless-identifiers` subprojects; [spec/headless-identifiers](headless-identifiers/index.md)), 9 web example apps (Solid
since 2026-11-18; plus Swift and .NET MAUI native example apps) and 202 helper packages, one top-level
subproject each (the per-framework catalogs were dissolved into them 2026-10-10;
`bin/list-helper-packages <framework>`). Packages publish from this
monorepo; the per-subproject subtree mirrors were deleted 2026-10-10, and
only the docs site is still pushed to its own repository (`make publish-github-pages`).
Full directory tree, the per-framework table, and the
multi-forge source hosting: [spec/architecture/](architecture/index.md).

### The three subproject layers

- **Headless** (9 full-catalog subprojects + 1 at its full achievable
  scope, plus 10 `-headless-identifiers` add-ons) — framework libraries mirroring the full 674-component catalog
  (Web Components mirrors 639 of it): unstyled, accessible, zero CSS.
- **Examples** (9 web subprojects + 2 native mobile apps) — complete styled reference applications
  demonstrating every component with the NHS UK visual reference.
- **Helpers** (202 helper packages) — opinionated packages,
  each owning one complete interaction end to end: `theme-picker`,
  `locale-picker`, `text-size-picker`, `motion-picker`, `time-zone-picker` (icon button +
  APG listbox, own a user preference), `share-picker`, `search-picker`, `link-picker`, `menu-picker` and `settings-picker`
  (actions), `date-time-picker` and `color-picker` (form values), `picker-bar`, the grid-like helpers, editors, and `locale-translations` —
  SSR-safe, Svelte canonical. See [spec/helpers/](helpers/index.md).

### Required files

Every subproject and every component directory carries the same core
set — `index.md`, `README.md` (symlink to `index.md`), `AGENTS.md`, `spec/index.md`. Full per-file purpose tables:
[spec/architecture/](architecture/index.md#required-files-per-subproject).
`bin/test` verifies every component and every subproject has the
required files.

## 4. Design principles

The principle documents in `AGENTS/` are the binding rules; each has a
topic deep-dive under `spec/`. Summary:

### 4.1 Headless ([AGENTS/headless.md](../AGENTS/headless.md), [topic](headless/index.md))

Most specific semantic element first; ARIA only where semantics fall
short. Root carries the kebab-case base class + the consumer's class
hook; inner sub-classes are stable contracts; rest-props spread onto
the root. Components own focus, keyboard, ARIA, and bindable open/close
state — never data fetching, routing, locale formatting, persistence,
or animation. No stylesheets, fonts, images, or icons; no inline styles
except where structurally required (`display: contents` on
`ThemeProvider`). `data-*` is for consumer CSS/JS; ARIA is for
assistive technology.

### 4.2 Accessibility ([AGENTS/accessibility.md](../AGENTS/accessibility.md), [topic](accessibility/index.md))

WCAG 2.2 AAA target; WAI-ARIA APG 1.2 patterns for keyboard, roles,
states. Every interactive component is keyboard-operable with a
documented contract and an accessible name; no colour-only meaning;
live regions are deliberate; headless components never auto-animate.

### 4.3 Internationalisation ([AGENTS/internationalization.md](../AGENTS/internationalization.md), [topic](internationalization/index.md))

No hardcoded user-facing strings; stable text-prop names (`label`,
`description`, `placeholder`, `error`, …); locale-aware components take
the locale as a prop and never pick a default; anchors never embed
default text; plural/gender logic belongs to the consumer; RTL/bidi
inherits from the consumer's `dir`.

### 4.4 Theme ([AGENTS/theme.md](../AGENTS/theme.md), [topic](theme/index.md))

Themes live in example CSS and the optional `ThemeProvider` (flat token
object → `--theme-{path}` custom properties; variants via `data-theme`).
The headless layer bakes in no colour, spacing, typography, or
breakpoints — the forbidden-literal list is in the AGENTS file. The
root [`themes/`](../themes/) directory ships 74 ready-to-use reference theme
stylesheets (NHS England/Scotland/Wales patient + practitioner
variants, GOV.UK GDS, USWDS, the GC Design System (Canada), SGDS (Singapore), the Digital Agency (Japan), gov.br (Brazil), ECL (European Commission), AgDS (Australia), Adobe Spectrum, Mozilla Protocol, Ant Design, Atlassian, Excel, Fluent, GitHub Primer, IBM Carbon, Linear, Notion, Salesforce, SAP Fiori, Vercel, and
general-purpose themes) that the `theme-picker` helper loads at runtime
by swapping a managed `<link>` and setting `data-theme`.

### 4.5 Examples ([AGENTS/examples.md](../AGENTS/examples.md), [topic](examples/index.md))

Each example app ships a complete stylesheet (NHS UK is the default
visual reference) targeting the kebab-case Lily class names, with CSS
custom properties for tokens and no CSS framework. Three required
routes: `/`, `/components` (full searchable catalog), and
`/components/{slug}` (live demo per component); composed-page demos are
encouraged. Skip-link first, landmark structure, visible focus, and
keyboard-only completion on every page.

## 5. Component catalog

The canonical catalog is `components.tsv` — one row per component, three
tab-separated columns: slug, PascalCase name, description. Mirrored by
[AGENTS/components.md](../AGENTS/components.md) (with patterns),
[index.md](../index.md) (linked listing), and the per-framework
implementations; the example-app registries are regenerated from it by
`bin/generate-registries`.

**Current count: 674 components**: 486 core and 188 national identifier components (94 types, each an `-input` and a
`-view`). How the catalog grew to 661, addition by addition: [history](history/index.md#catalog-growth-to-661-moved-from-specindexmd-5).

The catalog spans forms, navigation, tables, layout, editorial /
scrollytelling, data visualisation, media, overlays, pickers and
ratings, semantic entities, and — grouped in their own "Special-Purpose
Identifiers" section, apart from the general-purpose components above —
188 national personal identifier components (94 identifier types ×
`-input` + `-view` across 50+ countries). The full category walkthrough
lives in [spec/components/](components/index.md); the national
identifiers in [spec/national-identifiers/](national-identifiers/index.md).

## 6. Naming conventions

The binding reference is [AGENTS/components.md](../AGENTS/components.md),
expanded in [spec/components/](components/index.md). Two rule families:

- **Suffix → HTML element mapping.** Each slug suffix fixes the root
  element: `-button` → `<button>`, `-input` → `<input>`, `-select` →
  `<select>`, `-nav` → `<nav>`, `-list` → `<ol>`/`<ul>`, `-list-item` →
  `<li>`, `-table` (+ `-table-head/-body/-foot/-row/-th/-td`) → table
  elements (gantt uses HTML names: `-table-thead` etc.), `-dialog` →
  `<dialog>`, `-picker` → `<div>`, and so on. The full table is in
  [spec/components/](components/index.md#suffix--element-mapping).
- **Compound name patterns.** Stable families compose predictably:
  `*Bar`+`*BarButton`, `*List`+`*ListItem`, `*Nav`+`*List`+`*ListItem`,
  `*Menu`+`*MenuItem`, `*Select`+`*SelectOption`, `*Picker`+
  `*PickerButton`, `*Input`+`*View`, `*Input`+`*Link`, `ContainerWith*`,
  and the table sub-element families.

## 7. Composition patterns

See [AGENTS/components.md §"Component composition patterns"](../AGENTS/components.md)
and the helper docs in [AGENTS/components-helpers/](../AGENTS/components-helpers/)
for canonical templates: Avatar, CalendarTable, DataTable, GanttTable,
GrailLayout, KanbanTable.

Headline patterns (recap):

- **Form**: `Form > Field > {Label, Input, Hint, ErrorMessage}` plus
  `ErrorSummary` and a `Button[type=submit]`.
- **Grail layout**: `GrailLayout > {TopHeader, LeftAside, CenterMain, RightAside,
BottomFooter}` for a five-region responsive page shell.
- **Navigation**: `*Nav > *List > *ListItem` for breadcrumbs, contents,
  pagination, sections, tree, chat, accordion.
- **Table**: `*Table > *TableHead | *TableBody | *TableFoot > *TableRow >
*TableTH | *TableTD`.

## 8. Per-component documentation

Each `components/{slug}/index.md` includes the following sections in this
order (corrected 2026-09-06: this list previously described a nine-section
order — Title, Description, When to Use, When Not to Use, Usage, Props,
ARIA, Keyboard, References — that none of the 491 files ever actually
followed; the real, consistently-implemented order below was verified
against a sample across the catalog):

1. **Title** — PascalCase name (as the `# ` heading; description follows
   as the opening paragraph, not its own heading).
2. **Implementation Notes** — format, algorithm, or behavioural detail
   that doesn't fit elsewhere.
3. **Props** — name, type, required, description.
4. **Usage** — realistic code example using semantic HTML with proper ARIA.
   Demo strings are concrete English content but flow through the same prop
   names a consumer would localise.
5. **Keyboard Interactions** — table of key + action.
6. **ARIA** — roles, states, properties used.
7. **When to Use** — 3-5 positive-guidance bullets (when this component is
   the right choice, what user needs it serves, what contexts it fits).
8. **When Not to Use** — 2-4 bullets that name a specific Lily alternative,
   anti-patterns, and contexts where it doesn't belong.
9. **Headless** — what the component does and does not decide visually.
10. **Styles** — pointers to the class hooks a consumer targets.
11. **Testing** — how the component's contract is verified.
12. **Advice** — practical guidance beyond the When-to/When-Not bullets.
13. **Related components** — cross-links to composed or adjacent components.
14. **References** — links to WAI-ARIA APG, NHS UK, MDN, etc.

The companion `AGENTS.md` carries the canonical machine-readable metadata
(HTML tag, ARIA, keyboard contract, props) used by AI coding agents — a
different, shorter file with its own structure, not a mirror of the above.

### 8.1 Quality standards for component docs

- Lily is headless: guidance is framework-agnostic.
- NHS research informs but doesn't dictate: adapt for headless context.
- "When Not to Use" always names specific Lily alternatives.
- Code examples use semantic HTML with proper ARIA.
- No hardcoded user-facing strings in examples — use realistic placeholder
  content.
- Consistent voice across all 674 components.

### 8.2 Component demo strategy (example subprojects)

Each `/components/{slug}` page renders the component metadata, a live demo, the demo's
markup, extra live-rendered variants, a **real** usage example and an import statement.
Demo HTML is keyed by slug in the canonical SvelteKit `component-demos.ts` map and copied
into the other apps by `bin/generate-registries`; usage examples and variants are generated
by `bin/generate-examples` (variants curated in `component-variants.json`); the docs-site
pages by `bin/generate-site-pages`. Rendering mechanism per framework, the data sources and
the usage-selection rules: [spec/examples/](examples/index.md#demonstration-pages).

## 9. Tooling

Scripts live in `bin/`. Every one, with what it does, is a line in [AGENTS/tools.md](../AGENTS/tools.md), which is
loaded with this file, so the list is not repeated here (2026-11-29, tasks.md P48-T17).

Which of these `bin/test` runs as a gate, and the complete list with flags: [spec/tooling](tooling/index.md).

A root `Makefile`'s `publish-github-pages` target wraps `bin/publish-github-pages`
as a memorable entry point. See
[monorepo-github-pages](monorepo-github-pages/index.md).

Note on syncing: two syncs run from the canonical root. `bin/sync-special-files`
propagates the top-level special files (LICENSE, CONTRIBUTING, SECURITY,
GOVERNANCE, …) into every subproject — a published package or a
copied-out subproject without a LICENSE is "all rights reserved" whatever
the monorepo says (see [special-files-for-public-repos](special-files-for-public-repos/index.md)).
`bin/sync` copies the canonical root `AGENTS.md`/`AGENTS/*.md` into
subprojects via `rsync`, not symlinks (a copy stays correct when a
subproject is packaged or copied out on its own).

## 10. References

External design systems and component libraries that inform Lily are listed in
[AGENTS/citations.md](../AGENTS/citations.md). The current default visual
reference for the example apps is the NHS UK design system; see
[AGENTS/nhs-uk-design-system-references.md](../AGENTS/nhs-uk-design-system-references.md)
for the canonical NHS pages.

Other inspirations include GOV.UK, ONSdigital, USWDS, Mozilla Protocol, Adobe
Spectrum, Ant Design, Wonderflow Wanda, Design System AU, DaisyUI, shadcn/ui,
Reuters graphics components.

Framework-specific notes:

- [AGENTS/sveltekit.md](../AGENTS/sveltekit.md) — Svelte 5 + SvelteKit 2 conventions.
- [AGENTS/nunjucks.md](../AGENTS/nunjucks.md) — Nunjucks macro conventions.

### 10.1 Reuters Graphics — editorial / scrollytelling influence

[Reuters Graphics components](https://github.com/reuters-graphics/graphics-components)
inspired Lily's editorial/scrollytelling primitives (`article-layout`,
`content-block`, `headline`, `byline`, `scroller*`, `feature-photo`,
`tile-map`, `visible`, `theme-provider`). Reuters is Svelte-specific
with SCSS; Lily adapts the patterns to its headless, zero-CSS approach
and excludes Reuters-specific branding. Full mapping and adaptation
table: [spec/citations/](citations/index.md), [spec/theme/](theme/index.md).

## 11. Acceptance criteria

The criteria below describe the **complete** Lily Design System. Anything
checked is considered live work; anything unchecked is queued in §12.

### 11.1 Catalog & docs

- [x] Canonical component list defined (674 components in `components.tsv`).
- [x] CSS style sheet template covers every component class hook.
- [x] All 674 components have a directory in `components/` with `index.md`,
      `README.md` (symlink), `AGENTS.md`, `spec/index.md`.
- [x] All 674 components have separate "When to Use" and "When Not to Use"
      sections (not combined).
- [x] All "When Not to Use" sections name specific Lily component alternatives.
- [x] All 37 NHS-equivalent components enhanced with NHS-researched guidance.
- [x] All ~370 remaining components enhanced with original headless-context
      guidance.
- [x] Component naming patterns documented and consistent.
- [x] Suffix-to-HTML-element mapping documented and accurate.
- [x] Composition patterns documented (Form, Navigation, Table, Grail Layout,
      Avatar, CalendarTable, DataTable, GanttTable, KanbanTable).

### 11.2 Subprojects

- [x] All 7 headless subprojects exist (HTML, Svelte, React, Vue,
      Angular, Blazor, Nunjucks), each fully verified. Per-framework
      npm/NuGet publish status: [CHANGELOG.md](../CHANGELOG.md).
- [x] All 7 example subprojects exist, plus the Alpine.js example app (8 in all) (HTML+CSS+JS, SvelteKit, Next.js,
      Nuxt.js, Angular + Analog.js, Blazor Web, Nunjucks Eleventy).
- [x] Helpers exist for all 8 frameworks, one top-level subproject per
      package (Svelte canonical; React, Vue, Angular, HTML, Nunjucks, Blazor and
      Web Components ports), each framework shipping the
      eleven `*-picker` helpers plus `picker-bar` (88 `*-picker` packages;
      `motion-picker` added 2026-09-03, `search-picker` 2026-10-02).
      Per-catalog test counts: [spec/testing/](testing/index.md); the
      accessibility-hardening sweeps that produced the current counts: §14.1.
- [x] All 184 subprojects have required files (`index.md`, `README.md`
      symlink, `AGENTS.md`, `spec/index.md`).
      All use the spec-driven `spec/index.md` layout the May 2026 migration
      standardised on (it replaces the older split plan.md / tasks.md).
- [x] All example subprojects reference `AGENTS/examples.md` for route
      requirements.
- [x] All example subprojects have a `/components` route listing the full catalog.
- [x] All example subprojects have a `/components/{slug}` route with a live
      demo per component.
- [x] Component-demo data files include an `html` demo field for every
      component in each example subproject.

### 11.3 Tooling & verification

- [x] `bin/list-components-as-kebab-case` and `…-as-pascal-case` work.
- [x] `bin/list-implementations` works.
- [x] `bin/create-component-directory` and `bin/create-implementation-directory`
      scaffold correctly.
- [x] `bin/test` passes against the repository, all components, all subprojects.
- [x] `bin/sync` keeps shared files in sync (rsync, not symlink).
- [x] Retired 2026-10-10: `bin/git-subtree-push` and the per-subproject subtree mirrors (packages publish from the monorepo).

### 11.4 Verified

The point-in-time verification snapshots moved to [history](history/index.md#verified-snapshots-moved-from-specindexmd-114); the
current test counts are in [spec/testing](testing/index.md), and `bin/test` and `bin/ci` are the live checks.

### 11.5 Accessibility audit (axe-core via Playwright)

Per-app axe-core baseline and the WCAG rule set live in
[spec/accessibility/index.md](accessibility/index.md); all 7 example
apps are clean on their full route baseline as of 2026-09-02 (re-verified,
plan P1-T6). svelte-sveltekit's full 491/491 per-component catalog sweep
(`e2e/axe-catalog.spec.ts`) is clean again too — see §11.5a and §11.5b.

### 11.5a–b Full-catalog axe sweeps (2026-08-27, 2026-09-02)

The two sweep write-ups (24 demo-markup/theme/token defects, then the `scrollable-region-focusable`
code-snippet finding) moved to [history](history/index.md)
— they are dated records, not current state. The current baseline is in [accessibility](accessibility/index.md).

### 11.6 Responsive viewport sweep

Every example app asserts skip-link presence, `<main>`/H1 visibility and no horizontal overflow at each of its widths;
routes and sizes are in [spec/testing](testing/index.md).

### 11.7 Storybook coverage

674 / 674 stories in svelte, react, vue, html, nunjucks, angular (and 639 / 639 in Web Components, its full achievable scope); Solid and Blazor have none — there is no
idiomatic `@storybook/blazor`, and bUnit + `dotnet watch` covers the
same exploration use case. Angular uses the webpack-based
`@storybook/angular` builder rather than Vite. Full table:
[spec/testing/index.md](testing/index.md).

### 11.8 Open backlog

Completed items are recorded in [CHANGELOG.md](../CHANGELOG.md) and §12. The `DateRange`/`ReviewDate`
item that stood here was closed 2026-10-06: `DateRange` is a `<fieldset>` holding two `<input type="date">`
in every library, and `ReviewDate` is a `<time>` in every library (see the CHANGELOG). Open work is
tracked in [tasks.md](../tasks.md) Phase 9.

The completed items (Angular end-to-end verification, Blazor and HTML axe/responsive fixes, the
Angular wrapper-host semantics fix) moved to [history](history/index.md)
on 2026-10-06; CHANGELOG.md records each.

## 12. Implementation status

### 12.1 Completed work

The full release-by-release record lives in
[CHANGELOG.md](../CHANGELOG.md) (and §14.1 highlights). Summary of the
completed epochs:

- **Catalog & infrastructure** — canonical list (674 components), CSS
  class-hook template, `bin/` toolchain, modular AGENTS docs, all 10
  web headless libraries + 10 identifier add-ons + 9 web example apps + 202 helper packages.
- **Per-component docs** — all components carry `index.md` with
  When-to-Use / When-Not-to-Use guidance (NHS-researched where an NHS
  equivalent exists), plus canonical `AGENTS.md` metadata and a
  spec-driven `spec/index.md`.
- **Demos & registries** — per-slug live demos in every example app;
  registries generated from the catalog.
- **Test infrastructure** — per-framework unit suites, Storybook
  coverage, Playwright e2e, axe-core baselines, responsive sweeps
  (verified state in §11.4–§11.7).

### 12.2 Open backlog

Backlog items live in [tasks.md](../tasks.md) (see §11.8) and are not duplicated here. New work
items go there as a numbered task with a Verify line; the spec topic that motivates a task links to it.

## 13. Roadmap

Near-term focus (2026-10-30), from the open items in [tasks.md](../tasks.md): proof before breadth —
fill the screen-reader matrix (P16-T9) so Lily Core can have members, decide the 9 remaining native-platform
candidates (P16-T4), and the open worldwide-equity items (P17-T7 to P17-T11). The keyboard-test gaps are closed
(P12-T5a: every key contract has a key test or a recorded reason), and so is the CSS class-name audit
(`bin/check-class-names`, P9-T11).

Long-term: versioned releases per subproject npm/NuGet package
(started — see §14.1); contributor onboarding documentation
(currently informal).

## 14. Tracking

- Package: lily
- Version: 0.12.0
- Created: 2025-08-09
- Updated: 2026-12-28
- License: `MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B`
  (SPDX expression; or contact for other terms). See
  [LICENSE.md](../LICENSE.md) — it is the single source of truth, and every
  package manifest carries the same expression.
- Contact: Joel Parker Henderson <joel@joelparkerhenderson.com>
- Canonical catalog: [components.tsv](../components.tsv) (674 rows, tab-separated:
  slug, name, description)
- Companion docs: [AGENTS.md](../AGENTS.md), [AGENTS/*.md](../AGENTS/),
  [index.md](../index.md), [CHANGELOG.md](../CHANGELOG.md)
- Source and publishing: this monorepo only (subtree mirrors deleted 2026-10-10; the docs site's own repository is pushed by `make publish-github-pages`)

### 14.1 Changelog highlights

[0.12.0, 28 December 2026](../CHANGELOG.md) lets a Gantt chart save fail, links `go-to-top` and `section-link` to `#top`
by default, sets `data-invalid` on a field in the markup catalogs and keeps Blazor nested navigation's level on a slow
connection.

[0.11.0, 27 December 2026](../CHANGELOG.md) adds form bindings for composite inputs and fixes focus recovery in nested navigation across the web catalogs. The HTML and Web Components Gantt charts also wait for a save that can fail, and those Gantt charts and kanban boards no longer lose a click on the next field.

[0.10.0, 27 December 2026](../CHANGELOG.md) adds server-side grid processing and asynchronous saves.
It also fixes accessible descriptions, keyboard navigation and video previews across the web catalogs.

The dated, per-event narrative moved to [history](history/index.md) on 2026-10-06 (it had
grown to more than half of this file). [CHANGELOG.md](../CHANGELOG.md) remains the
canonical release record.

The most recent of them, to 2026-11-19, are in [history](history/index.md#highlights-to-2026-11-19-moved-from-specindexmd-141).

---

Lily™ and Lily Design System™ are trademarks.
