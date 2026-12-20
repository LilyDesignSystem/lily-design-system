---
name: lily-design-system-skill
description: Explains Lily Design System™ concepts, terminology, and usage patterns — the headless-versus-example layers, the 674-component catalog (486 core plus 188 national identifier add-ons), naming, composition, theming, helpers, and the supported frameworks. Use when someone asks what Lily is, which package to install, what a Lily term means, how to compose a pattern, or wants a working example in a framework. For working on the Lily monorepo itself, use lily-design-system-maintainer-skill.
license: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B
---

# Lily Design System™ — concepts & usage

Lily is a free, open-source, **headless** design system: a canonical catalog
of 674 accessible components (`components.tsv`), implemented in eight frameworks in full
(HTML, Svelte, React, Vue, Angular, Blazor, Nunjucks, Solid), plus Web Components (639 of 674) and Alpine.js
snippets (all 674), that ship
semantic HTML, ARIA, focus management, and keyboard behaviour — and **no
CSS**. A paired set of **example** apps shows the same catalog fully styled
(the current visual reference is NHS UK) so adopters can see it working
end-to-end before wiring it into their own app.

Canonical monorepo: <https://github.com/LilyDesignSystem/lily-design-system>.
Docs and searchable catalog: <https://lilydesignsystem.com/>.

## The two layers

- **Headless** — the library you actually depend on. One package per
  framework (HTML, Svelte, React, Vue, Angular, Blazor, Nunjucks, Solid, Web
  Components, Alpine.js). Every component picks the most specific HTML element for the
  job, wires up ARIA and keyboard behaviour, and puts a stable kebab-case
  class on its root element — that class is the _only_ styling contract.
  Nothing else about visual appearance is decided for you.
- **Example** — a full reference app per framework (none for Web Components), styled end to end, that
  demonstrates every component and several composed pages (a contact form, a
  dashboard, a settings page, and more). Read the example's CSS as a working
  answer to "how would I style this component," not as something you import.

If a request is about _how a component looks_, point at the example app and
its CSS. If it's about _what markup and behaviour a component ships_, that's
the headless layer.

## Core terms

| Term           | Meaning                                                                                                                                                                                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Component**  | One entry in the catalog — a slug, a PascalCase name, an HTML tag, an ARIA/keyboard contract. E.g. `breadcrumb-nav` / `BreadcrumbNav` / `<nav>`.                                                                                                                                                                                     |
| **Slug**       | The kebab-case identifier for a component, also its CSS class hook (`.breadcrumb-nav`).                                                                                                                                                                                                                                              |
| **Class hook** | The one stable CSS class every component's root element carries. Consumer CSS targets it; nothing else is a contract to rely on unless the component's docs name a sub-class.                                                                                                                                                        |
| **Helper**     | A small opinionated package (`theme-picker`, `locale-picker`, `share-picker`, `date-time-picker`, `data-grid`, …) that owns one whole interaction — not just markup, but the popup, the keyboard behaviour, and (for the preference pickers) applying + persisting a preference. Helpers are a layer above plain catalog components. |
| **Theme**      | A ready-to-use stylesheet (74 stylesheets under `themes/`) targeting the class hooks — NHS England/Scotland/Wales, GOV.UK, USWDS, Adobe Spectrum, Mozilla Protocol, and general-purpose light/dark. The `theme-picker` helper swaps between them at runtime.                                                                         |
| **Subproject** | One top-level directory of the monorepo: a headless library or example app for one framework (e.g. `@lilydesignsystem/react-headless`), or one helper package. All publish from the one monorepo.                                                                                                                                    |

## Naming conventions

Every slug's suffix fixes its HTML element — `-button` → `<button>`,
`-input` → `<input>`, `-nav` → `<nav>`, `-list`/`-list-item` → `<ol>`/`<li>`,
`-table` (+ `-table-head`/`-body`/`-foot`/`-row`/`-th`/`-td`) → the table
family, `-dialog` → `<dialog>`, `-picker` → `<div>`, `-select` → `<select>`.
See [reference/naming-and-catalog.md](reference/naming-and-catalog.md) for
the full mapping and the compound family patterns (`*List`/`*ListItem`,
`*Nav`/`*List`/`*ListItem`, `*Menu`/`*MenuItem`, `*Picker`/`*PickerButton`,
`*Input`/`*View`, table sub-elements, and more).

## Composing components

Components snap together into a handful of recurring shapes — a form, a
navigation trail, a table, a five-region page shell. Worked examples in
several frameworks: [reference/composition-patterns.md](reference/composition-patterns.md).

## The catalog at a glance

674 components, grouped by category and by purpose (show, collect, navigate, inform, structure, act) in
`components-categories.tsv` and `components-purposes.tsv`; they include 188 national personal identifier components
(input/view pairs). Each headless library ships the 486 core components and the identifiers as a separate
`*-headless-identifiers` add-on package.
Full listing: `components.tsv` in the canonical repo, or browse it at
<https://lilydesignsystem.com/components/>.

## Picking a framework

Eight frameworks ship a headless library at full catalog scope, each with a styled example app (nine example
apps in all, counting Alpine.js): HTML, Svelte 5, React 19, Vue 3, Angular, Blazor (.NET), Nunjucks and Solid. Two more catalogs:
Web Components (native custom elements, 639 of 674; table sub-elements and interactive list items cannot be autonomous
custom elements; no example app) and Alpine.js (all 674 as annotated snippets plus one plugin, with an example app).
Slugs, props and ARIA/keyboard contracts are the same everywhere — pick whichever matches your stack. Packages are
named like `@lilydesignsystem/react-headless` (npm) and `LilyDesignSystem.Blazor.Headless` (NuGet); check the package's
`INSTALL.md` or `docs/faq/index.md` ("Which package do I install for my framework?") for current versions. Each framework also
has its own more specific skill (`lily-design-system-{framework}-skill`, `-headless-skill`, `-helpers-skill`); a `maui` skill covers
.NET MAUI. The repo also holds `kotlin` and Swift-oriented subprojects; see `spec/android-kotlin` and `spec/apple-swift` before
advising on them.

## Helpers and label packs

Above the headless catalog sit the **helper packages**, one top-level package each: icon-button pickers (theme, locale, text size,
motion, share, search, link, menu, settings, time zone) plus the `date-time-picker` and `color-picker` form fields, `picker-bar`, the grid-like `data-grid`,
`kanban-board`, `gantt-chart`, `calendar` and `filter`, the `markdown-editor` and `org-editor`, `record-editor` (Svelte, React, Vue, Solid, Angular, Web Components), and `locale-translations`, in each
framework catalog (Alpine has the grid-like four and the two editors). The grid-like helpers take a large `labels` object and ship no English; the
repository's `shared/label-packs/` holds that object ready-made for 64 locales (English reviewed, 63 machine drafts awaiting native-speaker
review). Ask for `spec/label-packs/index.md` before writing labels by hand.

## Making a Lily layout responsive

Responsive behaviour is your CSS (or a Lily theme's), never a component's: headless components carry no media
queries, sizes or breakpoints. The rules the themes follow, which are worth following in your own CSS:

- Mobile first: base rules are the narrow layout; queries add width with `min-width`.
- Prefer intrinsic sizing (`minmax()`, `min()`, `clamp()`, `flex-wrap`, `auto-fit`) to breakpoints. `grid` takes a
  `minColumnWidth` for "as many columns as fit".
- Breakpoints in `rem` from one table: `40rem`, `48rem`, `64rem`, `80rem`, `96rem`.
- Components answer to the space they are given (container queries; the `grail-layout` regions are the containers in
  the themes), page shells answer to the window.
- Logical properties (`inline-size`, `margin-inline`) so right-to-left needs no second stylesheet.
- No horizontal page scroll at 320 CSS pixels (WCAG 1.4.10) and usable at 400% zoom (1.4.4); wide content scrolls
  inside its own labelled region; text never goes below `1rem`; long unbroken strings wrap (`overflow-wrap: anywhere`).
- `grail-layout` collapses right aside first, then left; source order is reading order.

Ask for `spec/responsive/index.md` for the full rules and how each is checked.

## What Lily deliberately doesn't do

No bundled CSS, fonts, icons, or images in the headless layer. No data
fetching, routing, persistence, or locale-specific formatting inside a
component — those stay with the consumer. No hardcoded user-facing
strings — every label, placeholder, and error message is a prop the
consumer supplies.

## Getting started and where the docs are

- Try one component with no install: the FAQ at `docs/faq/index.md` (site: <https://lilydesignsystem.com/faq/>) has a one-file HTML example and install commands per framework.
- Guided tour: <https://lilydesignsystem.com/getting-started/>. Per-component docs: `components/{slug}/index.md`. Specification: `spec/index.md`. Binding rules: `AGENTS/*.md`.
- Task playbooks (installation, adding a component, theme authoring, Bootstrap migration, and composing a service journey) are the skills `lily-design-system-install`, `lily-design-system-add-component`, `lily-design-system-theme`, `lily-design-system-migrate-from-bootstrap`, and `lily-design-system-compose-journey`.
- Accessibility target is WCAG 2.2 AAA; read `docs/accessibility-statement.md` for exactly what that does and does not claim.

## Troubleshooting

- "Nothing is styled": expected. Headless ships no CSS; add a theme from `themes/` (the `@lilydesignsystem/themes` package) or write CSS against the class hooks.
- A prop or label shows no text: user-facing strings are props; supply them (or a label pack from `locale-translations`).
- A component missing in Web Components: it is one of the 35 permanently excluded; use another catalog or the HTML/Alpine snippet.
- Counts in older docs differ (632, 636, 608): `components.tsv` is canonical.
