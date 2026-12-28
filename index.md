# Lily Design System™

[![Test coverage](docs/coverage-badge.svg)](docs/coverage.md)

Lily Design System is a free open source design system that anyone can use and improve.

This is brand new work and we welcome collaboration, guidance, and feedback.

Contact <joel@joelparkerhenderson.com>

Lily is headless: the components ship semantic HTML, ARIA, and keyboard
behaviour, and you ship every visual decision. The same markup, styled by an
example app's stylesheet and bare:

![A component-detail page from the SvelteKit example app, styled with the NHS UK visual reference](assets/images/example-styled.png)

![The same breadcrumb markup with no stylesheet: a browser-default ordered list](assets/images/example-unstyled.png)

Lily targets WCAG 2.2 AAA — and says precisely what that does and does not
mean in the [accessibility statement](docs/accessibility-statement.md).

Real npm and NuGet publishes run exclusively through GitHub Actions
(`.github/workflows/publish.yml`) inside a human-approved `production`
environment using OIDC [Trusted Publishing](spec/trusted-publishing/index.md)
and npm provenance (no long-lived registry tokens in CI).

The living specification is [spec/index.md](spec/index.md). The modular reference docs are in
[AGENTS.md](AGENTS.md) and [AGENTS/](AGENTS/). For a topic-by-topic walkthrough,
see the modular specification docs under [spec/](spec/index.md).

New here? [Getting started in five minutes](https://lilydesignsystem.com/getting-started/): install one package, render a
labelled field and a button, and add a theme, in any of the ten frameworks.

## How the pieces fit

Lily is a stack of layers, each owning one job: the **catalog** (674 named components, `components.tsv` — 486 core + 188 national identifiers), **headless** libraries (the catalog as unstyled, accessible components in ten web frameworks, plus early-stage Swift, Kotlin, and .NET MAUI libraries), **helpers** (202 packages that own a whole interaction: pickers, data grid, kanban board, calendar, Gantt chart, filter, editors, locale translations, record editor), **themes** (74 stylesheets), **examples** (styled apps, nine web + two native) and **skills** (38 instructions for AI agents). Which one to reach for: the site page [How the pieces fit](https://lilydesignsystem.com/how-the-pieces-fit/).

## AI agent support

Thirty-eight [Claude Skills](https://code.claude.com/docs/en/skills) give an AI
coding agent a curated entry point:
[lily-design-system-skill](lily-design-system-skill) for people
building _with_ Lily (concepts, naming, composition patterns),
[lily-design-system-maintainer-skill](lily-design-system-maintainer-skill)
for people working _on_ this monorepo (required files, `bin/` tooling,
the spec-driven workflow), nine framework-umbrella skills
(`{framework}-skill`) that map a framework's headless/helpers/example-app
subprojects and point down into the more specific skills, eighteen
framework-specific skills — one `{framework}-headless-skill` and one
`{framework}-helpers-skill` per framework family (angular, blazor, html,
nunjucks, react, solid, svelte, vue, web-components) — each scoped to exactly
the one real subproject it covers,
[lily-design-system-alpine-headless-skill](lily-design-system-alpine-headless-skill)
for the Alpine.js catalog,
[lily-design-system-maui-skill](lily-design-system-maui-skill) for .NET MAUI,
[lily-design-system-swift-skill](lily-design-system-swift-skill) and
[lily-design-system-kotlin-skill](lily-design-system-kotlin-skill) for SwiftUI and Jetpack Compose,
plus five task playbooks for installation, adding a
component, theme authoring, Bootstrap migration, and composing a service journey. All 38 live at this monorepo's root (their
standalone mirror repositories were retired on 2026-10-10). See
[spec/agent-skills/](spec/agent-skills/index.md) for the full list, or
the docs site's [Lily + Claude Code](https://lilydesignsystem.com/skills/)
page for a guided tour.
[llms.txt](llms.txt) and [llms.json](llms.json)
give any LLM tool a curated map of the project's most important content,
following the [llms.txt convention](https://llmstxt.org); the docs site
publishes its own pair at its own root with site-appropriate links. See
[spec/agent-skills/](spec/agent-skills/index.md) and
[spec/llms-json-and-llms-txt/](spec/llms-json-and-llms-txt/index.md).

How AI tools are actually used to build this project — disclosure, human
oversight, quality controls, and the rule that AI sessions may prepare
releases and dry-runs but never push real packages without human approval —
is in [AI_STATEMENT.md](AI_STATEMENT.md) and
[GOVERNANCE.md](GOVERNANCE.md) § AI agent publish authority, not this section.

## Examples

Batteries-included web examples that demonstrate components in real apps:

- [HTML CSS JS examples](lily-design-system-html-css-js-examples)
- [Svelte SvelteKit examples](lily-design-system-svelte-sveltekit-examples)
- [React Next.js examples](lily-design-system-react-next-examples)
- [Vue Nuxt.js examples](lily-design-system-vue-nuxt-examples)
- [Angular Analog examples](lily-design-system-angular-examples)
- [Blazor Web examples](lily-design-system-blazor-web-examples)
- [Nunjucks Eleventy examples](lily-design-system-nunjucks-eleventy-examples)
- [Alpine.js examples](lily-design-system-alpine-examples)
- [Solid examples](lily-design-system-solid-examples)
- Native mobile examples: [Swift examples](lily-design-system-swift-examples), [.NET MAUI examples](lily-design-system-maui-examples)

Headless versions if you want to use components with all your own styles (full web catalogs ship 486 core components, with 451 in Web Components. The 188 national personal identifiers live in each framework's `*-headless-identifiers` add-on package):

- [HTML headless](lily-design-system-html-headless)
- [Svelte headless](lily-design-system-svelte-headless)
- [React headless](lily-design-system-react-headless)
- [Vue headless](lily-design-system-vue-headless)
- [Angular headless](lily-design-system-angular-headless)
- [Blazor headless](lily-design-system-blazor-headless)
- [Nunjucks headless](lily-design-system-nunjucks-headless)
- [Solid headless](lily-design-system-solid-headless)
- [Web Components headless](lily-design-system-web-components-headless) — at its full achievable scope (639 of 674; the remaining 35 are permanently excluded, not backlog)
- [Alpine.js headless](lily-design-system-alpine-headless) — all 674 components as annotated HTML snippets plus one Alpine plugin (`@lilydesignsystem/alpine-headless`), with its own [example app](lily-design-system-alpine-examples) and six helpers: the data grid, kanban board, calendar, Gantt chart, Markdown editor and Org editor
- Native mobile libraries (early-stage clinical/core subset): [Swift](lily-design-system-swift), [Kotlin](lily-design-system-kotlin), [.NET MAUI](lily-design-system-maui)

## Helpers

Small, opinionated helper packages for every framework, one top-level
subproject each.
Each of the nine full-helper frameworks (HTML, Svelte, React, Vue, Angular, Blazor, Nunjucks, Web Components, Solid) ships twelve `*-picker` helpers (including `color-picker`) plus `picker-bar`, the grid-like `data-grid`, `kanban-board`,
`gantt-chart`, `calendar` and `filter`, the `markdown-editor` and `org-editor`, and `locale-translations` (21 per framework). Svelte, React, Vue, Angular,
Web Components and Solid also ship the `record-editor` (with it, `nunjucks-listbox-behavior` and the six Alpine.js
packages, 202 helper packages in all), and each owns one complete interaction end to end:

- **theme-picker**, **locale-picker**, **text-size-picker**, **motion-picker**
  and **time-zone-picker** own a user preference: selection, DOM application (`data-theme`,
  `lang`/`dir`, `data-text-size`, `data-motion`, `data-time-zone`), and optional
  `localStorage` persistence. Each is an icon button opening a WAI-ARIA
  APG listbox; motion-picker's initial value defers to the platform's
  own `(prefers-reduced-motion: reduce)` signal.
- **share-picker** owns an action: the native share sheet where the
  platform has one, else a disclosure of consumer-supplied destinations
  plus copy-the-URL. Applies nothing, persists nothing.
- **search-picker** owns an action too: a magnifying-glass icon opening
  a search field and a `⏎` submit button; a search for `foo` performs a
  GET to `/?foo`. Applies nothing, persists nothing.
- **link-picker** owns an action: a home icon opening a disclosure of the page links the app
  defines. Applies nothing, persists nothing.
- **menu-picker** and **settings-picker** own an interaction with no content of their own: a
  hamburger or a cog icon opening a dropdown of whatever the app provides (links, buttons, a form).
  Applies nothing, persists nothing.
- **date-time-picker** owns a form value: a typeable text field plus an
  APG date-picker dialog, locale-correct from `Intl`. Applies nothing,
  persists nothing — a date in a form is data, not a preference.

- HTML helpers, one top-level subproject per package:
  - [`calendar`](lily-design-system-html-calendar)
  - [`data-grid`](lily-design-system-html-data-grid)
  - [`date-time-picker`](lily-design-system-html-date-time-picker)
  - [`filter`](lily-design-system-html-filter)
  - [`gantt-chart`](lily-design-system-html-gantt-chart)
  - [`kanban-board`](lily-design-system-html-kanban-board)
  - [`link-picker`](lily-design-system-html-link-picker)
  - [`locale-picker`](lily-design-system-html-locale-picker)
  - [`locale-translations`](lily-design-system-html-locale-translations)
  - [`markdown-editor`](lily-design-system-html-markdown-editor)
  - [`menu-picker`](lily-design-system-html-menu-picker)
  - [`motion-picker`](lily-design-system-html-motion-picker)
  - [`org-editor`](lily-design-system-html-org-editor)
  - [`picker-bar`](lily-design-system-html-picker-bar)
  - [`search-picker`](lily-design-system-html-search-picker)
  - [`settings-picker`](lily-design-system-html-settings-picker)
  - [`share-picker`](lily-design-system-html-share-picker)
  - [`text-size-picker`](lily-design-system-html-text-size-picker)
  - [`theme-picker`](lily-design-system-html-theme-picker)
  - [`time-zone-picker`](lily-design-system-html-time-zone-picker)
- Svelte helpers (canonical reference), one top-level subproject per package:
  - [`calendar`](lily-design-system-svelte-calendar)
  - [`data-grid`](lily-design-system-svelte-data-grid)
  - [`date-time-picker`](lily-design-system-svelte-date-time-picker)
  - [`filter`](lily-design-system-svelte-filter)
  - [`gantt-chart`](lily-design-system-svelte-gantt-chart)
  - [`kanban-board`](lily-design-system-svelte-kanban-board)
  - [`link-picker`](lily-design-system-svelte-link-picker)
  - [`locale-picker`](lily-design-system-svelte-locale-picker)
  - [`locale-translations`](lily-design-system-svelte-locale-translations)
  - [`markdown-editor`](lily-design-system-svelte-markdown-editor)
  - [`menu-picker`](lily-design-system-svelte-menu-picker)
  - [`motion-picker`](lily-design-system-svelte-motion-picker)
  - [`org-editor`](lily-design-system-svelte-org-editor)
  - [`record-editor`](lily-design-system-svelte-record-editor)
  - [`picker-bar`](lily-design-system-svelte-picker-bar)
  - [`search-picker`](lily-design-system-svelte-search-picker)
  - [`settings-picker`](lily-design-system-svelte-settings-picker)
  - [`share-picker`](lily-design-system-svelte-share-picker)
  - [`text-size-picker`](lily-design-system-svelte-text-size-picker)
  - [`theme-picker`](lily-design-system-svelte-theme-picker)
  - [`time-zone-picker`](lily-design-system-svelte-time-zone-picker)
- React helpers, one top-level subproject per package:
  - [`calendar`](lily-design-system-react-calendar)
  - [`data-grid`](lily-design-system-react-data-grid)
  - [`date-time-picker`](lily-design-system-react-date-time-picker)
  - [`filter`](lily-design-system-react-filter)
  - [`gantt-chart`](lily-design-system-react-gantt-chart)
  - [`kanban-board`](lily-design-system-react-kanban-board)
  - [`link-picker`](lily-design-system-react-link-picker)
  - [`locale-picker`](lily-design-system-react-locale-picker)
  - [`locale-translations`](lily-design-system-react-locale-translations)
  - [`markdown-editor`](lily-design-system-react-markdown-editor)
  - [`menu-picker`](lily-design-system-react-menu-picker)
  - [`motion-picker`](lily-design-system-react-motion-picker)
  - [`org-editor`](lily-design-system-react-org-editor)
  - [`record-editor`](lily-design-system-react-record-editor)
  - [`picker-bar`](lily-design-system-react-picker-bar)
  - [`search-picker`](lily-design-system-react-search-picker)
  - [`settings-picker`](lily-design-system-react-settings-picker)
  - [`share-picker`](lily-design-system-react-share-picker)
  - [`text-size-picker`](lily-design-system-react-text-size-picker)
  - [`theme-picker`](lily-design-system-react-theme-picker)
  - [`time-zone-picker`](lily-design-system-react-time-zone-picker)
- Vue helpers, one top-level subproject per package:
  - [`calendar`](lily-design-system-vue-calendar)
  - [`data-grid`](lily-design-system-vue-data-grid)
  - [`date-time-picker`](lily-design-system-vue-date-time-picker)
  - [`filter`](lily-design-system-vue-filter)
  - [`gantt-chart`](lily-design-system-vue-gantt-chart)
  - [`kanban-board`](lily-design-system-vue-kanban-board)
  - [`link-picker`](lily-design-system-vue-link-picker)
  - [`locale-picker`](lily-design-system-vue-locale-picker)
  - [`locale-translations`](lily-design-system-vue-locale-translations)
  - [`markdown-editor`](lily-design-system-vue-markdown-editor)
  - [`menu-picker`](lily-design-system-vue-menu-picker)
  - [`motion-picker`](lily-design-system-vue-motion-picker)
  - [`org-editor`](lily-design-system-vue-org-editor)
  - [`record-editor`](lily-design-system-vue-record-editor)
  - [`picker-bar`](lily-design-system-vue-picker-bar)
  - [`search-picker`](lily-design-system-vue-search-picker)
  - [`settings-picker`](lily-design-system-vue-settings-picker)
  - [`share-picker`](lily-design-system-vue-share-picker)
  - [`text-size-picker`](lily-design-system-vue-text-size-picker)
  - [`theme-picker`](lily-design-system-vue-theme-picker)
  - [`time-zone-picker`](lily-design-system-vue-time-zone-picker)
- Angular helpers, one top-level subproject per package:
  - [`calendar`](lily-design-system-angular-calendar)
  - [`data-grid`](lily-design-system-angular-data-grid)
  - [`date-time-picker`](lily-design-system-angular-date-time-picker)
  - [`filter`](lily-design-system-angular-filter)
  - [`gantt-chart`](lily-design-system-angular-gantt-chart)
  - [`kanban-board`](lily-design-system-angular-kanban-board)
  - [`link-picker`](lily-design-system-angular-link-picker)
  - [`locale-picker`](lily-design-system-angular-locale-picker)
  - [`locale-translations`](lily-design-system-angular-locale-translations)
  - [`markdown-editor`](lily-design-system-angular-markdown-editor)
  - [`menu-picker`](lily-design-system-angular-menu-picker)
  - [`motion-picker`](lily-design-system-angular-motion-picker)
  - [`org-editor`](lily-design-system-angular-org-editor)
  - [`record-editor`](lily-design-system-angular-record-editor)
  - [`picker-bar`](lily-design-system-angular-picker-bar)
  - [`search-picker`](lily-design-system-angular-search-picker)
  - [`settings-picker`](lily-design-system-angular-settings-picker)
  - [`share-picker`](lily-design-system-angular-share-picker)
  - [`text-size-picker`](lily-design-system-angular-text-size-picker)
  - [`theme-picker`](lily-design-system-angular-theme-picker)
  - [`time-zone-picker`](lily-design-system-angular-time-zone-picker)
- Blazor helpers, one top-level subproject per package:
  - [`calendar`](lily-design-system-blazor-calendar)
  - [`data-grid`](lily-design-system-blazor-data-grid)
  - [`date-time-picker`](lily-design-system-blazor-date-time-picker)
  - [`filter`](lily-design-system-blazor-filter)
  - [`gantt-chart`](lily-design-system-blazor-gantt-chart)
  - [`kanban-board`](lily-design-system-blazor-kanban-board)
  - [`link-picker`](lily-design-system-blazor-link-picker)
  - [`locale-picker`](lily-design-system-blazor-locale-picker)
  - [`locale-translations`](lily-design-system-blazor-locale-translations)
  - [`markdown-editor`](lily-design-system-blazor-markdown-editor)
  - [`menu-picker`](lily-design-system-blazor-menu-picker)
  - [`motion-picker`](lily-design-system-blazor-motion-picker)
  - [`org-editor`](lily-design-system-blazor-org-editor)
  - [`picker-bar`](lily-design-system-blazor-picker-bar)
  - [`search-picker`](lily-design-system-blazor-search-picker)
  - [`settings-picker`](lily-design-system-blazor-settings-picker)
  - [`share-picker`](lily-design-system-blazor-share-picker)
  - [`text-size-picker`](lily-design-system-blazor-text-size-picker)
  - [`theme-picker`](lily-design-system-blazor-theme-picker)
  - [`time-zone-picker`](lily-design-system-blazor-time-zone-picker)
- Nunjucks helpers, one top-level subproject per package:
  - [`calendar`](lily-design-system-nunjucks-calendar)
  - [`data-grid`](lily-design-system-nunjucks-data-grid)
  - [`date-time-picker`](lily-design-system-nunjucks-date-time-picker)
  - [`filter`](lily-design-system-nunjucks-filter)
  - [`gantt-chart`](lily-design-system-nunjucks-gantt-chart)
  - [`kanban-board`](lily-design-system-nunjucks-kanban-board)
  - [`link-picker`](lily-design-system-nunjucks-link-picker)
  - [`listbox-behavior`](lily-design-system-nunjucks-listbox-behavior)
  - [`locale-picker`](lily-design-system-nunjucks-locale-picker)
  - [`locale-translations`](lily-design-system-nunjucks-locale-translations)
  - [`markdown-editor`](lily-design-system-nunjucks-markdown-editor)
  - [`menu-picker`](lily-design-system-nunjucks-menu-picker)
  - [`motion-picker`](lily-design-system-nunjucks-motion-picker)
  - [`org-editor`](lily-design-system-nunjucks-org-editor)
  - [`picker-bar`](lily-design-system-nunjucks-picker-bar)
  - [`search-picker`](lily-design-system-nunjucks-search-picker)
  - [`settings-picker`](lily-design-system-nunjucks-settings-picker)
  - [`share-picker`](lily-design-system-nunjucks-share-picker)
  - [`text-size-picker`](lily-design-system-nunjucks-text-size-picker)
  - [`theme-picker`](lily-design-system-nunjucks-theme-picker)
  - [`time-zone-picker`](lily-design-system-nunjucks-time-zone-picker)
- Web Components helpers — an independent copy of the HTML helpers with `lily-*` tags, one top-level subproject per package:
  - [`calendar`](lily-design-system-web-components-calendar)
  - [`data-grid`](lily-design-system-web-components-data-grid)
  - [`date-time-picker`](lily-design-system-web-components-date-time-picker)
  - [`filter`](lily-design-system-web-components-filter)
  - [`gantt-chart`](lily-design-system-web-components-gantt-chart)
  - [`kanban-board`](lily-design-system-web-components-kanban-board)
  - [`link-picker`](lily-design-system-web-components-link-picker)
  - [`locale-picker`](lily-design-system-web-components-locale-picker)
  - [`locale-translations`](lily-design-system-web-components-locale-translations)
  - [`markdown-editor`](lily-design-system-web-components-markdown-editor)
  - [`menu-picker`](lily-design-system-web-components-menu-picker)
  - [`motion-picker`](lily-design-system-web-components-motion-picker)
  - [`org-editor`](lily-design-system-web-components-org-editor)
  - [`record-editor`](lily-design-system-web-components-record-editor)
  - [`picker-bar`](lily-design-system-web-components-picker-bar)
  - [`search-picker`](lily-design-system-web-components-search-picker)
  - [`settings-picker`](lily-design-system-web-components-settings-picker)
  - [`share-picker`](lily-design-system-web-components-share-picker)
  - [`text-size-picker`](lily-design-system-web-components-text-size-picker)
  - [`theme-picker`](lily-design-system-web-components-theme-picker)
  - [`time-zone-picker`](lily-design-system-web-components-time-zone-picker)
- Alpine.js helpers, one top-level subproject per package (unpublished; each a subset of its Svelte reference):
  - [`calendar`](lily-design-system-alpine-calendar)
  - [`data-grid`](lily-design-system-alpine-data-grid)
  - [`gantt-chart`](lily-design-system-alpine-gantt-chart)
  - [`kanban-board`](lily-design-system-alpine-kanban-board)
  - [`markdown-editor`](lily-design-system-alpine-markdown-editor)
  - [`org-editor`](lily-design-system-alpine-org-editor)

## Themes

The [themes/](themes) directory ships 65 standalone reference theme
stylesheets that target the Lily™ class hooks — NHS England, NHS Scotland,
and NHS Wales (patient and practitioner variants), GOV.UK GDS, USWDS,
Adobe Spectrum, Mozilla Protocol, Ant Design, Atlassian, Excel, Fluent, GitHub Primer, IBM Carbon, Linear, Notion, Salesforce, SAP Fiori, Vercel, and general-purpose light/dark themes.
The theme-picker helper loads them at runtime.

## Components

The canonical catalog is [components.tsv](components.tsv) — 674 components. Each
slug below links to the per-component documentation.

- [accordion-checkbox](components/accordion-checkbox): a checkbox option that reveals an accordion panel when checked
- [accordion-link](components/accordion-link): an accordion link
- [accordion-list](components/accordion-list): an accordion ordered list of list item components
- [accordion-list-item](components/accordion-list-item): an accordion list item component
- [accordion-nav](components/accordion-nav): an accordion navigation area for collapsible accordion information
- [action-bar](components/action-bar): a contextual action bar that appears when items are selected, showing the selection count and bulk action buttons
- [action-bar-button](components/action-bar-button): one action button inside an action bar
- [action-group](components/action-group): a group of action buttons that can collapse to an overflow menu when space is constrained
- [action-link](components/action-link): a hyperlink styled as an action trigger
- [address-input](components/address-input): an input for searching or manually entering an address
- [addressograph-box](components/addressograph-box): a box that shows a person's identification details, such as name, tracking information, and salient notations
- [affix](components/affix): a wrapper that pins its content to a viewport position while the page scrolls
- [ai-label](components/ai-label): an indicator of AI instances that is a pathway to AI explainability
- [alert](components/alert): a status message for important information or feedback
- [alert-dialog](components/alert-dialog): a modal dialog for urgent messages requiring user acknowledgment
- [angle-slider-range-input](components/angle-slider-range-input): a range input for selecting an angle in degrees
- [announcement-banner](components/announcement-banner): a banner highlighting important messages for all users
- [answer](components/answer): an answer is anything that responds to a question, request, action, etc.
- [area-chart](components/area-chart): an area chart visualization showing sized components in continuous data
- [article-layout](components/article-layout): a top-level article wrapper that sets CSS custom properties for content column widths
- [aspect-ratio-container](components/aspect-ratio-container): a container that maintains a fixed aspect ratio
- [autosuggest](components/autosuggest): a text input that proposes matching options as users type
- [avatar](components/avatar): an avatar indicator that shows an avatar image or avatar text
- [avatar-group](components/avatar-group): a group of avatar components
- [avatar-image](components/avatar-image): an avatar indicator inside image such as a user photo
- [avatar-text](components/avatar-text): an avatar indicator inner text such as a user name
- [back-link](components/back-link): a navigation link to return to a previous page
- [badge](components/badge): a small label for counts, statuses, or categories
- [banner](components/banner): a prominent message bar across the top of a page
- [banner-box](components/banner-box): a banner box that is inside a banner component, using flexbox horizontal
- [bar-chart](components/bar-chart): a horizontal bar chart visualization for displaying data
- [barcode-image](components/barcode-image): a visual machine-readable symbolic code image, such as for a scanner
- [beach-ball](components/beach-ball): a decorative animated beach ball element
- [blockquote](components/blockquote): a block-level quotation with optional source citation
- [body-text](components/body-text): a rendered text block within a content width container
- [breadcrumb-link](components/breadcrumb-link): one breadcrumb link in the trail
- [breadcrumb-list](components/breadcrumb-list): an ordered list of breadcrumb list items
- [breadcrumb-list-item](components/breadcrumb-list-item): one breadcrumb list item in the trail
- [breadcrumb-nav](components/breadcrumb-nav): a navigation container for breadcrumb trail links
- [button](components/button): a generic clickable button element
- [button-group](components/button-group): a wrapper that groups related buttons together
- [button-input](components/button-input): an input element of type button for form actions <input type="button">
- [byline](components/byline): an author attribution with publish and update timestamps
- [calendar-range-picker](components/calendar-range-picker): a picker for selecting a date range on a calendar
- [calendar-table](components/calendar-table): a calendar table interactive grid for managing dates, days, etc. <table>
- [calendar-table-body](components/calendar-table-body): a calendar table interactive grid tbody for managing dates, days, etc. <tbody>
- [calendar-table-foot](components/calendar-table-foot): a calendar table interactive grid tfoot for managing dates, days, etc. <tfoot>
- [calendar-table-head](components/calendar-table-head): a calendar table interactive grid thead for managing dates, days, etc. <thead>
- [calendar-table-row](components/calendar-table-row): a calendar table interactive grid row for managing dates, days, etc. <tr>
- [calendar-table-td](components/calendar-table-td): a calendar table interactive grid data cell for managing dates, days, etc. <td>
- [calendar-table-th](components/calendar-table-th): a calendar table interactive grid header cell for managing dates, days, etc. <th>
- [call-to-action](components/call-to-action): a prominent prompt encouraging user action
- [caption](components/caption): a caption for a figure element
- [card](components/card): a grouped content container with header, body, and footer areas
- [care-card](components/care-card): a medical care instruction card with urgency levels
- [carousel](components/carousel): a slideshow for cycling through content items
- [cascader](components/cascader): a multi-level dropdown for selecting a value from a hierarchy
- [character](components/character): a single character display element
- [character-counter](components/character-counter): a counter showing remaining or used characters in a text field
- [chat-list](components/chat-list): an ordered list of chat list item components
- [chat-list-item](components/chat-list-item): one chat list item component, typically containing one chat message component
- [chat-message](components/chat-message): a chat message shows one chat conversation message entry and all its data, including the author avatar, author name, time, etc.
- [chat-nav](components/chat-nav): a navigation container for chat information
- [check-list](components/check-list): an ordered list of check list item components
- [check-list-item](components/check-list-item): one check list item component with a checkbox
- [checkbox-group](components/checkbox-group): a group component that manages a collection of checkboxes with shared state
- [checkbox-input](components/checkbox-input): a checkbox input for toggling a boolean value <input type="checkbox">
- [citation](components/citation): a citation acknowledges the relevance of a work of another to the topic of discussion
- [clamp-text](components/clamp-text): a text container that truncates content to a maximum number of lines
- [clipboard-copy-button](components/clipboard-copy-button): a button that copies text to the clipboard
- [coachmark](components/coachmark): an anchored popover that spotlights and explains a single feature
- [code](components/code): an inline code span for displaying short code snippets within surrounding text
- [code-block](components/code-block): a block of formatted code with optional line numbers and line highlighting
- [collapsible](components/collapsible): a container that can be expanded or collapsed
- [collection-list](components/collection-list): a compact list of multiple related items such as articles or events
- [collection-list-item](components/collection-list-item): one item in a collection list with optional image, heading, meta, and description
- [color-input](components/color-input): an input for selecting a color value <input type="color">
- [color-radio-group](components/color-radio-group): a fieldset radio group for selecting a color swatch
- [color-radio-input](components/color-radio-input): a radio input for one choice of a color swatch <input type="radio">
- [column-chart](components/column-chart): a vertical column chart visualization for displaying data
- [combobox](components/combobox): a text input combined with a dropdown list for filtering options
- [command](components/command): a command palette for searching and executing actions
- [comment](components/comment): a comment is anything that expresses an opinion, observation, explanation, etc.
- [container](components/container): a generic block-level content container
- [container-with-fixed-width](components/container-with-fixed-width): a centered content wrapper with a fixed max-width breakpoint
- [container-with-fluid-width](components/container-with-fluid-width): a full-width content wrapper with horizontal padding
- [content-block](components/content-block): a content width constraint container with named column widths
- [contents-link](components/contents-link): one table of contents link
- [contents-list](components/contents-list): an contents ordered list of contents list item components
- [contents-list-item](components/contents-list-item): one contents list item
- [contents-nav](components/contents-nav): a contents navigation area
- [context-menu](components/context-menu): a menu that appears on right-click or long-press
- [context-menu-item](components/context-menu-item): one item in a context menu
- [contextual-help](components/contextual-help): a help button that opens a popover with explanatory content
- [currency-input](components/currency-input): a text input for a money amount in a stated currency; formatting and locale parsing are the consumer's
- [data-filter-form](components/data-filter-form): a form for filtering data by criteria
- [data-table](components/data-table): a data table interactive grid for displaying and sorting tabular data <table>
- [data-table-body](components/data-table-body): a data table interactive grid tbody for displaying and sorting tabular data <tbody>
- [data-table-foot](components/data-table-foot): a data table interactive grid tfoot for displaying and sorting tabular data <tfoot>
- [data-table-head](components/data-table-head): a data table interactive grid thead for displaying and sorting tabular data <thead>
- [data-table-row](components/data-table-row): a data table interactive grid row for displaying and sorting tabular data <tr>
- [data-table-td](components/data-table-td): a data table interactive grid data cell for displaying and sorting tabular data <td>
- [data-table-th](components/data-table-th): a data table interactive grid header cell for displaying and sorting tabular data <th>
- [date-field](components/date-field): a structured field for entering date components
- [date-input](components/date-input): an input for entering a date value <input type="date">
- [date-range](components/date-range): paired start and end date inputs
- [date-time-local-input](components/date-time-local-input): an input for entering a date and time without time zone <input type="datetime-local">
- [date-time-now-input](components/date-time-now-input): an input for entering a date and time and "now" button <input type="date"><input type="time"><button type="button">
- [date-time-view](components/date-time-view): a read-only display of a formatted date and time
- [description-list](components/description-list): a definition list displaying information in key-value format <dl>
- [description-list-item](components/description-list-item): one key-value pair in a description list using dt and dd elements
- [details](components/details): a disclosure widget that shows and hides content
- [dial](components/dial): a rotary dial control for selecting a value
- [dial-group](components/dial-group): a group of dial components
- [dialog](components/dialog): a modal or non-modal dialog window
- [diff](components/diff): a side-by-side comparison of two items
- [digital-object-identifier-link](components/digital-object-identifier-link): a permanent hyperlink for a Digital Object Identifier (DOI) to an electronic source
- [do-list](components/do-list): a guideline list of encouraged do-list-item components
- [do-list-item](components/do-list-item): an encouraged-practice item in a do-list guideline list
- [document-list](components/document-list): a list displaying documents with titles and metadata
- [document-list-item](components/document-list-item): one document entry in a document list
- [dont-list](components/dont-list): a guideline list of discouraged dont-list-item components
- [dont-list-item](components/dont-list-item): a discouraged-practice item in a dont-list guideline list
- [download-button](components/download-button): a download link styled as a button, with optional file size and format metadata
- [draft](components/draft): an early preliminary version of content such as an article, email, report, etc.
- [drawer](components/drawer): a panel that slides in from the edge of the screen
- [dropdown-menu](components/dropdown-menu): a menu that opens below a trigger button
- [editable](components/editable): an inline-editable text element that toggles between view and edit modes
- [inline-edit-form](components/inline-edit-form): a form wrapper for inline editing of content
- [email-input](components/email-input): an input for entering an email address <input type="email">
- [email-link](components/email-link): a mailto hyperlink for an email address
- [emoji](components/emoji): a single emoji character with accessible name
- [emoji-character-radio-group](components/emoji-character-radio-group): a fieldset radio group for selecting an emoji character
- [emoji-character-radio-input](components/emoji-character-radio-input): a radio input for one choice of an emoji character <input type="radio">
- [end-notes](components/end-notes): a section of titled endnote items at the end of an article
- [error-message](components/error-message): an error message associated with a form field
- [error-summary](components/error-summary): a summary of all validation errors on a form
- [event](components/event): an event component that contains other event-related information
- [expander](components/expander): a control that expands to reveal more content
- [feature-card](components/feature-card): a large content card with a prominent image positioned alongside or above the text
- [feature-photo](components/feature-photo): a responsive photo with lazy loading and alt text validation
- [field](components/field): a form field wrapper with label, input, and error message
- [fieldset](components/fieldset): a group of related form fields with a legend
- [figure](components/figure): a self-contained figure with optional caption
- [file-dialog](components/file-dialog): a dialog for browsing and selecting files
- [file-input](components/file-input): an input for selecting files from the file system <input type="file">
- [file-manager](components/file-manager): a file browser for navigating and managing files
- [file-upload](components/file-upload): a drag-and-drop area for uploading files
- [five-face-rating-radio-group](components/five-face-rating-radio-group): a fieldset radio group for selecting a 1-5 satisfaction rating using face labels
- [five-face-rating-radio-input](components/five-face-rating-radio-input): a radio input for one choice of a 1-5 satisfaction rating <input type="radio">
- [five-face-rating-view](components/five-face-rating-view): a read-only display of a five-face satisfaction rating
- [five-star-rating-radio-group](components/five-star-rating-radio-group): a fieldset radio group for selecting a 1-5 star rating
- [five-star-rating-radio-input](components/five-star-rating-radio-input): a radio input for one choice of a 1-5 star rating <input type="radio">
- [five-star-rating-view](components/five-star-rating-view): a read-only display of a five-star rating
- [flair](components/flair): a decorative highlight or emphasis element
- [flex-stack](components/flex-stack): a flex layout container for vertical or horizontal stacking with consistent gap
- [float-button](components/float-button): a floating action button anchored to a viewport corner
- [floating-panel](components/floating-panel): a panel that floats above page content
- [footer](components/footer): a page or section footer area
- [footnote](components/footnote): a footnote reference and content element
- [form](components/form): a form element for collecting and submitting user data
- [framer](components/framer): a container for framed content display with decorative border
- [gantt-table](components/gantt-table): a Gantt chart table interactive grid for planning schedule visualization <table>
- [gantt-table-tbody](components/gantt-table-tbody): a Gantt chart table interactive grid tbody for planning schedule visualization <tbody>
- [gantt-table-td](components/gantt-table-td): a Gantt chart table interactive grid data cell for planning schedule visualization <td>
- [gantt-table-tfoot](components/gantt-table-tfoot): a Gantt chart table interactive grid tfoot for planning schedule visualization <tfoot>
- [gantt-table-th](components/gantt-table-th): a Gantt chart table interactive grid header cell for planning schedule visualization <th>
- [gantt-table-thead](components/gantt-table-thead): a Gantt chart table interactive grid thead for planning schedule visualization <thead>
- [gantt-table-tr](components/gantt-table-tr): a Gantt chart table interactive grid row for planning schedule visualization <tr>
- [go-to-next-section](components/go-to-next-section): a link that takes users to the next section of the current page
- [go-to-previous-section](components/go-to-previous-section): a link that takes users to the previous section of the current page
- [go-to-top](components/go-to-top): a link that returns users to the top of a long page
- [government-banner](components/government-banner): a banner identifying a website as belonging to a government, with an expandable details panel
- [government-identifier](components/government-identifier): an identifier section with a parent agency logo, agency name, and required government links
- [grail-layout](components/grail-layout): a responsive web design structure with header, left aside, center main, right aside, footer
- [grail-layout-bottom-footer](components/grail-layout-bottom-footer): grail layout bottom footer full width with <footer> tag
- [grail-layout-center-main](components/grail-layout-center-main): grail layout center main content with <main> tag
- [grail-layout-left-aside](components/grail-layout-left-aside): grail layout left aside sidebar with <aside> tag
- [grail-layout-right-aside](components/grail-layout-right-aside): grail layout right aside sidebar with <aside> tag
- [grail-layout-top-header](components/grail-layout-top-header): grail layout top header full width with <header> tag
- [graphic-block](components/graphic-block): a wrapper for charts and graphics with title, description, notes, and ARIA description
- [grid](components/grid): a CSS grid layout container with configurable columns and gap
- [hamburger-menu](components/hamburger-menu): a toggle button that opens a mobile navigation menu
- [header](components/header): a page or section header area
- [headline](components/headline): a page headline with heading, subtitle, and byline area
- [hero](components/hero): a large box or image with a title and description
- [hero-headline](components/hero-headline): a full-bleed hero section with headline overlaid on media
- [hidden-input](components/hidden-input): a hidden input for including data in form submission <input type="hidden">
- [hint](components/hint): hint text providing guidance for a form field
- [horizontal-scroller](components/horizontal-scroller): a horizontally scrollable content container
- [hover-card](components/hover-card): a card that appears on hover over a trigger element
- [iban-input](components/iban-input): an input for entering an International Bank Account Number (IBAN)
- [iban-view](components/iban-view): a read-only display of an International Bank Account Number (IBAN)
- [icon](components/icon): a container for displaying an icon
- [icon-button](components/icon-button): a button containing only an icon with a required accessible label
- [icon-list](components/icon-list): an ordered list of icon list item components
- [icon-list-item](components/icon-list-item): one item in an icon list with a leading icon slot
- [image](components/image): an image element with alt text
- [image-cropper](components/image-cropper): a container for cropping and resizing an image to a selected region
- [image-file-input](components/image-file-input): an input for selecting image files with preview
- [image-input](components/image-input): a graphical submit button that displays an image <input type="image">
- [info-state](components/info-state): a composition of illustration, title, description, and action for empty, error, or info states
- [information-callout](components/information-callout): a callout box highlighting informational content
- [input](components/input): a generic HTML input element
- [input-group](components/input-group): a group wrapping an input with prefix and suffix addons
- [input-with-mask](components/input-with-mask): an input displaying a format mask placeholder for the user to fill in
- [inset-text](components/inset-text): indented text to distinguish it from surrounding content
- [international-patient-summary](components/international-patient-summary): an International Patient Summary (HL7 FHIR IPS) laid out for a clinician: patient banner, contents, sections and document details, never silently missing a required section
- [international-patient-summary-section](components/international-patient-summary-section): one section of an International Patient Summary, with its LOINC code and a status that is never blank
- [kanban-table](components/kanban-table): a kanban board table interactive grid for organizing items by status <table>
- [kanban-table-body](components/kanban-table-body): a kanban board table interactive grid tbody for organizing items by status <tbody>
- [kanban-table-foot](components/kanban-table-foot): a kanban board table interactive grid tfoot for organizing items by status <tfoot>
- [kanban-table-head](components/kanban-table-head): a kanban board table interactive grid thead for organizing items by status <thead>
- [kanban-table-row](components/kanban-table-row): a kanban board table interactive grid row for organizing items by status <tr>
- [kanban-table-td](components/kanban-table-td): kanban board table interactive grid data cell for organizing items by status <td>
- [kanban-table-th](components/kanban-table-th): a kanban board table interactive grid header cell for organizing items by status <th>
- [kbd](components/kbd): show keyboard shortcuts and key combinations in a styled inline element
- [label](components/label): a label associated with a form input
- [line-chart](components/line-chart): a line chart visualization connecting data points to display data
- [listbox](components/listbox): a list of selectable options with keyboard navigation
- [loading](components/loading): a loading indicator, such as text, or image, or animation
- [masonry](components/masonry): a masonry layout container for variable-height items
- [measurement-instance-input](components/measurement-instance-input): an input for entering a measurement value and unit
- [measurement-instance-view](components/measurement-instance-view): a read-only display of a measurement value and unit
- [measurement-system-input](components/measurement-system-input): an input for selecting a measurement system
- [measurement-system-view](components/measurement-system-view): a read-only display of a measurement system
- [measurement-unit-input](components/measurement-unit-input): an input for selecting a measurement unit
- [measurement-unit-view](components/measurement-unit-view): a read-only display of a measurement unit
- [medical-banner](components/medical-banner): a prominent message bar across the top of a page, with medical information
- [medical-banner-box](components/medical-banner-box): a medical banner box that is inside a medical-banner component, using flexbox horizontal, with medical information
- [medical-banner-box-for-advice](components/medical-banner-box-for-advice): a medical record banner box for advice information e.g. contacts, contexts, plans, etc.
- [medical-banner-box-for-danger](components/medical-banner-box-for-danger): a medical record banner box for danger information e.g. reactions, warnings, alarms, etc.
- [mentions-input](components/mentions-input): a text input with at-mention autocomplete suggestions
- [menu](components/menu): a list of actions or options triggered by a button
- [menu-bar](components/menu-bar): a horizontal bar of menu triggers
- [menu-bar-button](components/menu-bar-button): one item in a menu bar
- [menu-group](components/menu-group): a labeled section of menu items within a menu
- [menu-item](components/menu-item): one item in a menu
- [meter](components/meter): a gauge displaying a scalar value within a known range
- [mockup-browser](components/mockup-browser): a box area that looks like a web browser
- [mockup-laptop](components/mockup-laptop): a box area that looks like a laptop computer
- [mockup-phone-landscape](components/mockup-phone-landscape): a box area that looks like a mobile phone in landscape orientation
- [mockup-phone-portrait](components/mockup-phone-portrait): a box area that looks like a mobile phone
- [mockup-shell](components/mockup-shell): a box area that looks like a terminal shell
- [mockup-tablet-landscape](components/mockup-tablet-landscape): a box area that looks like a tablet computer in landscape mode
- [mockup-tablet-portrait](components/mockup-tablet-portrait): a box area that looks like a tablet computer in portrait mode
- [mockup-watch](components/mockup-watch): a box area that looks like a smart watch
- [mockup-window](components/mockup-window): a box area that looks like a desktop window
- [month-input](components/month-input): an input for selecting a month and year <input type="month">
- [navigation-menu](components/navigation-menu): a site-wide navigation menu with links
- [net-promoter-score-radio-group](components/net-promoter-score-radio-group): a fieldset radio group for selecting a 0-10 Net Promoter Score
- [net-promoter-score-radio-input](components/net-promoter-score-radio-input): a radio input for one choice of a 0-10 Net Promoter Score <input type="radio">
- [net-promoter-score-view](components/net-promoter-score-view): a read-only display of a Net Promoter Score
- [newsletter-signup](components/newsletter-signup): an email subscription form composition with idle, submitting, success, and error states
- [notification](components/notification): a brief message about an event or update
- [number-input](components/number-input): an input for entering a numeric value with validation <input type="number">
- [option](components/option): an option element within a select dropdown
- [organization](components/organization): an organization component that contains other organization-related information
- [overlay-container](components/overlay-container): a full-viewport overlay backdrop for modals and sheets
- [padding-reset](components/padding-reset): a container that resets padding inside fluid-width containers
- [pagination-link](components/pagination-link): one pagination link in the trail
- [pagination-list](components/pagination-list): an ordered list of pagination list items
- [pagination-list-item](components/pagination-list-item): one pagination list item in the trail
- [pagination-nav](components/pagination-nav): an ordered list of page navigation links
- [panel](components/panel): a generic content panel with optional heading
- [password-input](components/password-input): an input for entering a password with obscured text <input type="password">
- [password-input-or-text-input-div](components/password-input-or-text-input-div): an input for entering a password <input type="password"> or text <input type="text"> with show/hide toggle
- [person](components/person): a person component that contains other person-related information
- [phase-banner](components/phase-banner): a banner showing service development phase and inviting feedback
- [photo-pack](components/photo-pack): a collection of photos displayed together as a group
- [pictogram](components/pictogram): an icon-based component pairing an icon with a title and description in a centered or side layout
- [pin-input-div](components/pin-input-div): a series of single-digit inputs for entering a PIN or OTP code
- [place](components/place): a place component that contains other place-related information
- [popconfirm-dialog](components/popconfirm-dialog): a popover dialog with confirm and cancel buttons
- [popover](components/popover): a floating content box anchored to a trigger element
- [popup](components/popup): a temporary overlay that appears above page content
- [postal-code-input](components/postal-code-input): an input for entering a postal or ZIP code
- [postal-code-view](components/postal-code-view): a read-only display of a postal or ZIP code
- [product-card](components/product-card): a specialized card for displaying a product with image, title, price, and actions
- [progress](components/progress): a horizontal progress bar showing completion
- [progress-bar](components/progress-bar): a horizontal progress indicator
- [progress-circle](components/progress-circle): a circular progress indicator
- [progress-spinner](components/progress-spinner): an indeterminate spinning progress indicator
- [qr-code-image](components/qr-code-image): a QR code image generated from text or URL data
- [question](components/question): a question is anything that asks for information, invites a response, tests knowledge, etc.
- [radio-group](components/radio-group): a group of radio buttons for selecting one option
- [radio-input](components/radio-input): a single radio button input <input type="radio">
- [range-input](components/range-input): a slider input for selecting a value within a range <input type="range">
- [red-amber-green-radio-group](components/red-amber-green-radio-group): a fieldset radio group for selecting a red/amber/green status
- [red-amber-green-radio-input](components/red-amber-green-radio-input): a radio input for one choice of a red/amber/green status <input type="radio">
- [red-amber-green-view](components/red-amber-green-view): a read-only display of a red/amber/green status
- [red-orange-yellow-green-blue-radio-group](components/red-orange-yellow-green-blue-radio-group): a fieldset radio group for selecting a five-level color status
- [red-orange-yellow-green-blue-radio-input](components/red-orange-yellow-green-blue-radio-input): a radio input for one choice of a five-level color status <input type="radio">
- [red-orange-yellow-green-blue-view](components/red-orange-yellow-green-blue-view): a read-only display of a five-level color status
- [related-content](components/related-content): a section providing links to related or supporting information
- [reset-input](components/reset-input): a button input that resets a form to default values <input type="reset">
- [resizable](components/resizable): a container that the user can resize by dragging
- [review-date](components/review-date): a display of a content review date
- [scatter-chart](components/scatter-chart): a scatter chart visualization using dots to display data
- [screen-reader-span](components/screen-reader-span): a visually hidden span of text intended for screen readers to provide more descriptive labels
- [scroll-area](components/scroll-area): a scrollable container with custom scrollbar support
- [scroll-bar](components/scroll-bar): a custom scrollbar element
- [scroller](components/scroller): a scrollytelling container with step-based foreground and background composition
- [scroller-base](components/scroller-base): a low-level scroll position tracking primitive for scrollytelling
- [scroller-video](components/scroller-video): a video-driven scrollytelling component with frame-by-frame scrubbing
- [search-input](components/search-input): an input for entering a search query <input type="search">
- [section-heading](components/section-heading): a styled heading introducing a major content section, with optional eyebrow and subtitle
- [section-link](components/section-link): one section link in the navigation
- [section-list](components/section-list): a list of section navigation items
- [section-list-item](components/section-list-item): one section navigation item
- [section-nav](components/section-nav): a navigation container for section navigation links
- [segment-group](components/segment-group): a group of mutually exclusive segment options
- [segment-group-item](components/segment-group-item): one selectable segment in a segment group
- [select](components/select): a dropdown select element for choosing one option
- [select-with-extras](components/select-with-extras): a select dropdown with additional features like search or groups
- [separator](components/separator): a horizontal or vertical divider between content sections
- [share-page](components/share-page): a component for sharing the page on social media
- [sheet](components/sheet): a panel that slides in from a screen edge as an overlay
- [sidebar](components/sidebar): a side panel for navigation or supplementary content
- [signature-pad](components/signature-pad): a drawing area for capturing a handwritten signature
- [skeleton](components/skeleton): a placeholder loading animation for content
- [skip-link](components/skip-link): a hidden link for keyboard users to skip to main content
- [slide-out-drawer](components/slide-out-drawer): a drawer that slides out from the side of the page
- [slider](components/slider): a draggable control for selecting a value along a track
- [slider-button](components/slider-button): a button with a slider that the user needs to slide to confirm
- [sonner](components/sonner): a toast notification manager
- [sparkline](components/sparkline): a small inline chart showing a data trend
- [split-button](components/split-button): a button with a primary action and a dropdown for related actions
- [split-view](components/split-view): a two-panel resizable layout container with a draggable divider between them
- [splitter](components/splitter): a draggable divider for resizing adjacent panels
- [statistic](components/statistic): a numeric value display with title, prefix, and suffix
- [status-light](components/status-light): a small colored dot status indicator paired with a status label
- [status-tag](components/status-tag): a tag showing the current status of a task
- [step-list](components/step-list): an ordered list of step items showing progress through a multi-step process
- [step-list-item](components/step-list-item): one step in a step list with status of waiting, in progress, finished, or error
- [sticky-promo-banner](components/sticky-promo-banner): a fixed-position promotional banner with a dismiss button
- [submit-input](components/submit-input): a button input that submits a form <input type="submit">
- [success-panel](components/success-panel): a panel confirming a task has been completed
- [summary-box](components/summary-box): a boxed callout highlighting key takeaways or next steps from a longer page
- [summary-list](components/summary-list): a description list of key-value summary pairs
- [summary-list-item](components/summary-list-item): one key-value pair in a summary list
- [super-banner](components/super-banner): a super-banner communicates a high-priority state that affects an entire app, experience, process, or system
- [switch-button](components/switch-button): a toggle switch for turning a setting on or off
- [tab-bar](components/tab-bar): a group of tabs for switching between content panels
- [tab-bar-button](components/tab-bar-button): one tab button in a tab group
- [tab-panel](components/tab-panel): a content panel associated with a tab in a tab bar
- [table](components/table): a table with rows and columns <table>
- [table-body](components/table-body): a table interactive grid tbody <tbody>
- [table-foot](components/table-foot): a table interactive grid tfoot <tfoot>
- [table-head](components/table-head): a table interactive grid thead <thead>
- [table-row](components/table-row): a table interactive grid row <tr>
- [table-td](components/table-td): a table interactive grid data cell <td>
- [table-th](components/table-th): a table interactive grid header cell <th>
- [tag](components/tag): a keyword label for categorizing content
- [tag-group](components/tag-group): a group of tag elements
- [tag-input-div](components/tag-input-div): an input for adding and removing tags
- [task-bar](components/task-bar): a horizontal bar of task shortcuts or actions
- [task-bar-button](components/task-bar-button): one item in a task bar
- [task-list](components/task-list): an ordered list of task list items
- [task-list-item](components/task-list-item): one task item with a checkbox and label
- [tel-input](components/tel-input): an input for entering a telephone number <input type="tel">
- [tel-link](components/tel-link): a tel hyperlink for a telephone number
- [text-area-input](components/text-area-input): a multi-line text input area
- [text-area-input-with-character-counter](components/text-area-input-with-character-counter): a multi-line text area input with a caption below that is a character counter "[number] of [maximum] characters"
- [text-input](components/text-input): a single-line text input field <input type="text">
- [text-input-with-search](components/text-input-with-search): a single-line text input field <input type="text"> with search capability
- [theme-provider](components/theme-provider): a container that applies CSS custom properties from a theme object to its children
- [theme-select](components/theme-select): a select dropdown for choosing a theme
- [theme-select-option](components/theme-select-option): one option in a theme select dropdown
- [theme-view](components/theme-view): a read-only display of the current theme
- [tile](components/tile): a grouping container that presents related content in a structured format, often as a single clickable area
- [tile-map](components/tile-map): a tile cartogram map with configurable layers for geographic data visualization
- [time-input](components/time-input): an input for entering a time value <input type="time">
- [time-picker-input](components/time-picker-input): an input with a dropdown for picking a time
- [timeline-list](components/timeline-list): an ordered list of chronological events or milestones
- [timeline-list-item](components/timeline-list-item): one event in a timeline list
- [timeout-dialog](components/timeout-dialog): a modal dialog warning users before session timeout
- [timer](components/timer): a countdown or elapsed time display
- [timer-button](components/timer-button): a button with a timer that will automatically click after a given amount of time
- [toast](components/toast): a brief auto-dismissing notification message
- [toggle-button](components/toggle-button): a button that toggles between pressed and unpressed states
- [toggle-group](components/toggle-group): a group of toggle buttons for selecting options
- [tool-bar](components/tool-bar): a horizontal bar of tool actions
- [tool-bar-button](components/tool-bar-button): one action button in a tool bar
- [tooltip](components/tooltip): a small popup showing descriptive text on hover or focus
- [tour](components/tour): a tour guide, such as for sightseeing, or pathways, or demonstrations, etc.
- [tour-list](components/tour-list): an ordered list of tour guide steps
- [tour-list-item](components/tour-list-item): one step in a tour guide list
- [transfer-list](components/transfer-list): a dual list box for moving items between two lists
- [tree-link](components/tree-link): one link in the tree
- [tree-list](components/tree-list): a hierarchical list with nested expandable items
- [tree-list-item](components/tree-list-item): one item in a tree navigation list
- [tree-menu](components/tree-menu): a hierarchical tree menu with expandable branches
- [tree-nav](components/tree-nav): a hierarchical navigation with expandable branches
- [tree-select](components/tree-select): a select dropdown showing a tree of hierarchical options
- [url-input](components/url-input): an input for entering a URL <input type="url">
- [validation-list](components/validation-list): a live-feedback list of input validation rules with pending, passed, and failed states
- [validation-list-item](components/validation-list-item): one validation rule in a validation list with a status of pending, passed, or failed
- [video-player](components/video-player): a video player with play-in-view behavior, custom controls, and IntersectionObserver support
- [visible](components/visible): an IntersectionObserver wrapper that exposes element visibility state
- [warning-callout](components/warning-callout): a callout box highlighting a warning message
- [watermark](components/watermark): a decorative repeating overlay text or image marking a page
- [week-input](components/week-input): an input for selecting a week and year <input type="week">
- [one-time-password-input](components/one-time-password-input): a single one-time-password input with a numeric keypad, SMS autofill, and a fixed length
- [multi-select](components/multi-select): a native select that allows choosing several options at once
- [multi-select-with-extras](components/multi-select-with-extras): a multiple-choice select with additional features like search, groups, or selected-value chips
- [empty-state](components/empty-state): a placeholder shown when a list, table, or view has nothing to display yet, with room for guidance and an action
- [show-more](components/show-more): a content region clamped to a shorter height with a button that reveals the rest
- [kbd-shortcut](components/kbd-shortcut): a keyboard shortcut made of one or more key caps, for example Ctrl plus K
- [calendar-year-table](components/calendar-year-table): a calendar grid showing the twelve months of one year
- [calendar-month-table](components/calendar-month-table): a calendar grid showing the days of one month
- [calendar-week-table](components/calendar-week-table): a calendar grid showing the seven days of one week
- [calendar-day-table](components/calendar-day-table): a calendar grid showing the time slots of one day
- [thinking](components/thinking): a collapsible block that shows an AI agent's reasoning or thinking, closed by default
- [gauge-chart](components/gauge-chart): a dial chart showing one value within a range, with optional thresholds
- [heatmap-chart](components/heatmap-chart): a grid chart where cell colour encodes the value at each row and column
- [radar-chart](components/radar-chart): a chart plotting several axes from a shared centre as a polygon
- [sankey-chart](components/sankey-chart): a flow chart where link width encodes the quantity moving between nodes
- [file-tree](components/file-tree): a hierarchical tree of folders and files with expandable folders
- [pie-chart](components/pie-chart): a circular chart divided into slices that show each part of a whole
- [ring-chart](components/ring-chart): a pie chart with a hollow centre, often used to show progress or a share of a total
- [funnel-chart](components/funnel-chart): a chart of stages narrowing from top to bottom, showing how a quantity drops at each step
- [candlestick-chart](components/candlestick-chart): a financial chart showing open, high, low and close values for each period as candles
- [composed-chart](components/composed-chart): a chart that combines several chart types, such as bars and a line, on shared axes
- [choropleth-chart](components/choropleth-chart): a map chart that shades regions by the value of a measure
- [sunburst-chart](components/sunburst-chart): a radial chart showing a hierarchy as concentric rings of arcs
- [streaming-text](components/streaming-text): text that arrives in chunks, as an AI answer streams in, announced once to screen readers when complete
- [tool-call](components/tool-call): a collapsible record of one tool invocation by an AI agent, with a name, a status word, and its input, output or error
- [tool-call-name](components/tool-call-name): the name of the tool in a tool call, shown in the summary
- [tool-call-status](components/tool-call-status): the status of a tool call as a word, such as pending, running, done or error
- [tool-call-input](components/tool-call-input): the input or arguments passed to a tool in a tool call
- [tool-call-output](components/tool-call-output): the output or result returned by a tool in a tool call
- [tool-call-error](components/tool-call-error): the error shown when a tool call fails
- [mark](components/mark): an inline highlight marking text as relevant or referenced, such as a search match, using the native mark element
- [chat-composer](components/chat-composer): a chat input form with a text area that grows with its content, sends on Enter, and turns its send button into a stop button while a reply is in progress
- [heatmap-chart-with-year-of-days](components/heatmap-chart-with-year-of-days): a heatmap chart of one year of days, one cell per day in week columns and weekday rows
- [middle-truncation](components/middle-truncation): a string shortened in the middle to fit its width, keeping the start and the end
- [wheel-picker](components/wheel-picker): a single-select listbox, vertical by default, where the selection follows the cursor, for choosing one of a short list by scrolling or typing
- [convert-div](components/convert-div): a group that converts a value from one unit into another, such as dollars into euros or miles into kilometres
- [convert-from-div](components/convert-from-div): the source side of a conversion, holding the value and unit to convert from
- [convert-from-value-div](components/convert-from-value-div): the value to convert from, such as a text input holding the number of dollars
- [convert-from-unit-div](components/convert-from-unit-div): the unit to convert from, such as a select box of currencies or lengths
- [convert-into-div](components/convert-into-div): the target side of a conversion, holding the value and unit to convert into
- [convert-into-value-div](components/convert-into-value-div): the converted value, such as a text input showing the number of euros
- [convert-into-unit-div](components/convert-into-unit-div): the unit to convert into, such as a select box of currencies or lengths
- [picture](components/picture): a responsive image wrapper that lets the browser choose among several sources, using the native picture element
- [warning-text](components/warning-text): a short warning shown as an icon and a bold line of text, with a visually hidden prefix supplied by the consumer
- [observation-view](components/observation-view): a read-only display of a clinical observation or test result, with its unit, reference range and interpretation flag
- [allergy-record-list](components/allergy-record-list): a list of a patient's allergies and intolerances, whose status is never blank
- [allergy-record-list-item](components/allergy-record-list-item): one allergy or intolerance in an allergy record list, with substance, reaction, severity, criticality and status
- [medication-view](components/medication-view): a read-only display of a medicine, with its name, strength, form, route and frequency
- [decision-support-card](components/decision-support-card): a clinical decision support card with a summary, urgency indicator, source, suggestions and override reasons
- [early-warning-score-view](components/early-warning-score-view): a read-only display of an early warning score, with its band and escalation text
- [age-view](components/age-view): a read-only display of a person's age, in the units suited to it
- [numeric-rating-scale-picker](components/numeric-rating-scale-picker): a picker for a 0 to 10 rating, such as pain, with the consumer's words at each end
- [body-map](components/body-map): a picker for marking regions of the body on a consumer-supplied drawing, with a checkbox for each region
- [record-list](components/record-list): a list of records from one section of a patient's record, whose status is never blank
- [medication-record-list](components/medication-record-list): a list of a patient's medicines, whose status is never blank
- [problem-record-list](components/problem-record-list): a list of a patient's problems and conditions, whose status is never blank
- [immunization-record-list](components/immunization-record-list): a list of a patient's immunizations, whose status is never blank
- [procedure-record-list](components/procedure-record-list): a list of a patient's procedures, whose status is never blank
- [device-record-list](components/device-record-list): a list of a patient's medical devices, whose status is never blank
- [record-list-item](components/record-list-item): one record in a record list, with its status and last update around the consumer's content
- [medication-record-list-item](components/medication-record-list-item): one medicine in a medication record list, with its status and when it applies
- [problem-record-list-item](components/problem-record-list-item): one problem or condition in a problem record list, with its clinical and verification status, severity, onset and resolution
- [immunization-record-list-item](components/immunization-record-list-item): one immunization in an immunization record list, with vaccine, date, dose and status
- [procedure-record-list-item](components/procedure-record-list-item): one procedure in a procedure record list, with its status and when it was performed
- [device-record-list-item](components/device-record-list-item): one medical device in a device record list, with its status and when it was used
- [duration-view](components/duration-view): a length of time, as an ISO 8601 duration in a <time> element, shown in the consumer's words
- [quantity-input-div](components/quantity-input-div): a quantity entered as a number and a unit, each unit with its own limits
- [record-provenance-view](components/record-provenance-view): who recorded a record, where it came from and whether it is signed, in the consumer's words
- [repeatable-fieldset](components/repeatable-fieldset): a group of identical fieldsets that a person adds to and removes from ("add another")
- [range-fieldset](components/range-fieldset): a fieldset of two range inputs for a minimum and a maximum that cannot cross
- [nest-nav](components/nest-nav): a navigation area that shows one level of a hierarchy at a time, with a way back
- [nest-list](components/nest-list): one level of a nest navigation, as an ordered list
- [nest-list-item](components/nest-list-item): one row of a nest list, holding a link, or a nest button and the list it opens
- [nest-button](components/nest-button): a button that moves a nest navigation one level deeper
- [nest-back-button](components/nest-back-button): a button that moves a nest navigation one level back
- [rail-nav](components/rail-nav): a named navigation rail that folds to icons and expands again
- [rail-link](components/rail-link): a link in a navigation rail: an icon or initials with its label, one native link in both states
- [quick-exit-link](components/quick-exit-link): a link that leaves the page at once for a safe site, by activating it or by pressing Shift three times
- [cookie-banner](components/cookie-banner): a labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons, then confirms the choice
- [lightbox-dialog](components/lightbox-dialog): a modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery
- [sortable-list](components/sortable-list): an ordered list the person can reorder with move up and move down buttons, without dragging
- [sortable-list-item](components/sortable-list-item): one item in a sortable list, with move up and move down buttons
- [page-feedback](components/page-feedback): a short question asking whether the page was useful, with yes and no buttons

## Special-Purpose Identifiers

National personal identifier components — government health-insurance,
national-ID, tax, and passport identifiers — kept separate from the
general-purpose catalog above. See
[spec/national-identifiers](spec/national-identifiers/index.md) for the
full contract.

- [al-imarat-raqm-al-huwiyah-input](components/al-imarat-raqm-al-huwiyah-input): an input for entering the United Arab Emirates' Emirates ID number
- [al-imarat-raqm-al-huwiyah-view](components/al-imarat-raqm-al-huwiyah-view): a read-only display of the United Arab Emirates' Emirates ID number
- [alba-community-health-index-input](components/alba-community-health-index-input): an input for entering Scotland's Community Health Index (CHI)
- [alba-community-health-index-view](components/alba-community-health-index-view): a read-only display of Scotland's Community Health Index (CHI)
- [aotearoa-national-health-index-input](components/aotearoa-national-health-index-input): an input for entering New Zealand's National Health Index (NHI) Number
- [aotearoa-national-health-index-view](components/aotearoa-national-health-index-view): a read-only display of New Zealand's National Health Index (NHI) Number
- [argentina-codigo-unico-de-identificacion-laboral-input](components/argentina-codigo-unico-de-identificacion-laboral-input): an input for entering Argentina's Codigo Unico de Identificacion Laboral (CUIL)
- [argentina-codigo-unico-de-identificacion-laboral-view](components/argentina-codigo-unico-de-identificacion-laboral-view): a read-only display of Argentina's Codigo Unico de Identificacion Laboral (CUIL)
- [as-saudiyah-raqm-al-huwiyah-al-wataniyah-input](components/as-saudiyah-raqm-al-huwiyah-al-wataniyah-input): an input for entering Saudi Arabia's National Identification Number
- [as-saudiyah-raqm-al-huwiyah-al-wataniyah-view](components/as-saudiyah-raqm-al-huwiyah-al-wataniyah-view): a read-only display of Saudi Arabia's National Identification Number
- [australia-individual-healthcare-identifier-input](components/australia-individual-healthcare-identifier-input): an input for entering Australia's Individual Healthcare Identifier (IHI)
- [australia-individual-healthcare-identifier-view](components/australia-individual-healthcare-identifier-view): a read-only display of Australia's Individual Healthcare Identifier (IHI)
- [australia-tax-file-number-input](components/australia-tax-file-number-input): an input for entering Australia's Tax File Number (TFN)
- [australia-tax-file-number-view](components/australia-tax-file-number-view): a read-only display of Australia's Tax File Number (TFN)
- [bangladesh-national-identity-card-input](components/bangladesh-national-identity-card-input): an input for entering Bangladesh's National ID (NID) number
- [bangladesh-national-identity-card-view](components/bangladesh-national-identity-card-view): a read-only display of Bangladesh's National ID (NID) number
- [belgique-numero-de-registre-national-input](components/belgique-numero-de-registre-national-input): an input for entering Belgium's Numéro de Registre National / Rijksregisternummer (NRN)
- [belgique-numero-de-registre-national-view](components/belgique-numero-de-registre-national-view): a read-only display of Belgium's Numéro de Registre National / Rijksregisternummer (NRN)
- [bharat-aadhaar-input](components/bharat-aadhaar-input): an input for entering India's Aadhaar number
- [bharat-aadhaar-view](components/bharat-aadhaar-view): a read-only display of India's Aadhaar number
- [brasil-cartao-nacional-de-saude-input](components/brasil-cartao-nacional-de-saude-input): an input for entering Brazil's Cartao Nacional de Saude (CNS)
- [brasil-cartao-nacional-de-saude-view](components/brasil-cartao-nacional-de-saude-view): a read-only display of Brazil's Cartao Nacional de Saude (CNS)
- [bulgaria-edinen-grazhdanski-nomer-input](components/bulgaria-edinen-grazhdanski-nomer-input): an input for entering Bulgaria's Единен граждански номер / Edinen grazhdanski nomer (EGN)
- [bulgaria-edinen-grazhdanski-nomer-view](components/bulgaria-edinen-grazhdanski-nomer-view): a read-only display of Bulgaria's Единен граждански номер / Edinen grazhdanski nomer (EGN)
- [canada-social-insurance-number-input](components/canada-social-insurance-number-input): an input for entering Canada's Social Insurance Number (SIN)
- [canada-social-insurance-number-view](components/canada-social-insurance-number-view): a read-only display of Canada's Social Insurance Number (SIN)
- [cesko-cestovni-pas-input](components/cesko-cestovni-pas-input): an input for entering Czech Republic's Cestovní pas
- [cesko-cestovni-pas-view](components/cesko-cestovni-pas-view): a read-only display of Czech Republic's Cestovní pas
- [cesko-rodne-cislo-input](components/cesko-rodne-cislo-input): an input for entering Czech Republic's Rodné číslo (RČ)
- [cesko-rodne-cislo-view](components/cesko-rodne-cislo-view): a read-only display of Czech Republic's Rodné číslo (RČ)
- [chile-rol-unico-nacional-input](components/chile-rol-unico-nacional-input): an input for entering Chile's Rol Unico Nacional (RUN)
- [chile-rol-unico-nacional-view](components/chile-rol-unico-nacional-view): a read-only display of Chile's Rol Unico Nacional (RUN)
- [colombia-cedula-de-ciudadania-input](components/colombia-cedula-de-ciudadania-input): an input for entering Colombia's Cedula de Ciudadania Number
- [colombia-cedula-de-ciudadania-view](components/colombia-cedula-de-ciudadania-view): a read-only display of Colombia's Cedula de Ciudadania Number
- [costa-rica-cedula-de-identidad-input](components/costa-rica-cedula-de-identidad-input): an input for entering Costa Rica's Cédula de Identidad
- [costa-rica-cedula-de-identidad-view](components/costa-rica-cedula-de-identidad-view): a read-only display of Costa Rica's Cédula de Identidad
- [cymru-rhif-y-gwasanaeth-iechyd-gwladol-input](components/cymru-rhif-y-gwasanaeth-iechyd-gwladol-input): an input for entering Wales's Rhif y Gwasanaeth Iechyd Gwladol (Rhif GIG)
- [cymru-rhif-y-gwasanaeth-iechyd-gwladol-view](components/cymru-rhif-y-gwasanaeth-iechyd-gwladol-view): a read-only display of Wales's Rhif y Gwasanaeth Iechyd Gwladol (Rhif GIG)
- [danmark-personnummer-input](components/danmark-personnummer-input): an input for entering Denmark's Personnummer (CPR-nummer) (CPR)
- [danmark-personnummer-view](components/danmark-personnummer-view): a read-only display of Denmark's Personnummer (CPR-nummer) (CPR)
- [deutschland-krankenversichertennummer-input](components/deutschland-krankenversichertennummer-input): an input for entering Germany's Krankenversichertennummer (KVNR)
- [deutschland-krankenversichertennummer-view](components/deutschland-krankenversichertennummer-view): a read-only display of Germany's Krankenversichertennummer (KVNR)
- [ecuador-cedula-de-identidad-input](components/ecuador-cedula-de-identidad-input): an input for entering Ecuador's Cedula de Identidad Number
- [ecuador-cedula-de-identidad-view](components/ecuador-cedula-de-identidad-view): a read-only display of Ecuador's Cedula de Identidad Number
- [eesti-isikukood-input](components/eesti-isikukood-input): an input for entering Estonia's Isikukood (IK)
- [eesti-isikukood-view](components/eesti-isikukood-view): a read-only display of Estonia's Isikukood (IK)
- [eire-individual-health-identifier-input](components/eire-individual-health-identifier-input): an input for entering Eire Individual Health Identifier (IHI) unique national healthcare identifier
- [eire-individual-health-identifier-view](components/eire-individual-health-identifier-view): a read-only display of Eire Individual Health Identifier (IHI) unique national healthcare identifier
- [ellada-dematerialised-securities-system-input](components/ellada-dematerialised-securities-system-input): an input for entering Greece's Dematerialised Securities System (DSS)
- [ellada-dematerialised-securities-system-view](components/ellada-dematerialised-securities-system-view): a read-only display of Greece's Dematerialised Securities System (DSS)
- [england-national-health-service-number-input](components/england-national-health-service-number-input): an input for entering England's National Health Service Number (NHS)
- [england-national-health-service-number-view](components/england-national-health-service-number-view): a read-only display of England's National Health Service Number (NHS)
- [espana-codigo-de-identificacion-fiscal-input](components/espana-codigo-de-identificacion-fiscal-input): an input for entering Spain's Código de Identificación Fiscal (CIF)
- [espana-codigo-de-identificacion-fiscal-view](components/espana-codigo-de-identificacion-fiscal-view): a read-only display of Spain's Código de Identificación Fiscal (CIF)
- [espana-tarjeta-sanitaria-individual-input](components/espana-tarjeta-sanitaria-individual-input): an input for entering an España Tarjeta Sanitaria Individual (TSI) unique national healthcare identifier
- [espana-tarjeta-sanitaria-individual-view](components/espana-tarjeta-sanitaria-individual-view): a read-only display of an España Tarjeta Sanitaria Individual (TSI) unique national healthcare identifier
- [france-numero-d-identification-au-repertoire-input](components/france-numero-d-identification-au-repertoire-input): an input for entering a France numéro d'identification au répertoire (NIR) unique national healthcare identifier
- [france-numero-d-identification-au-repertoire-view](components/france-numero-d-identification-au-repertoire-view): a read-only display of a France numéro d'identification au répertoire (NIR) unique national healthcare identifier
- [ghana-card-personal-identification-number-input](components/ghana-card-personal-identification-number-input): an input for entering Ghana's Ghana Card PIN
- [ghana-card-personal-identification-number-view](components/ghana-card-personal-identification-number-view): a read-only display of Ghana's Ghana Card PIN
- [guatemala-codigo-unico-de-identificacion-input](components/guatemala-codigo-unico-de-identificacion-input): an input for entering Guatemala's Código Único de Identificación (CUI)
- [guatemala-codigo-unico-de-identificacion-view](components/guatemala-codigo-unico-de-identificacion-view): a read-only display of Guatemala's Código Único de Identificación (CUI)
- [hanguk-jumin-deungnok-beonho-input](components/hanguk-jumin-deungnok-beonho-input): an input for entering South Korea's Resident Registration Number
- [hanguk-jumin-deungnok-beonho-view](components/hanguk-jumin-deungnok-beonho-view): a read-only display of South Korea's Resident Registration Number
- [hong-kong-identity-card-input](components/hong-kong-identity-card-input): an input for entering Hong Kong's Identity Card Number
- [hong-kong-identity-card-view](components/hong-kong-identity-card-view): a read-only display of Hong Kong's Identity Card Number
- [hrvatska-osobni-identifikacijski-broj-input](components/hrvatska-osobni-identifikacijski-broj-input): an input for entering Croatia's Osobni identifikacijski broj (OIB)
- [hrvatska-osobni-identifikacijski-broj-view](components/hrvatska-osobni-identifikacijski-broj-view): a read-only display of Croatia's Osobni identifikacijski broj (OIB)
- [indonesia-nomor-induk-kependudukan-input](components/indonesia-nomor-induk-kependudukan-input): an input for entering Indonesia's Nomor Induk Kependudukan (NIK)
- [indonesia-nomor-induk-kependudukan-view](components/indonesia-nomor-induk-kependudukan-view): a read-only display of Indonesia's Nomor Induk Kependudukan (NIK)
- [iran-kod-e-melli-input](components/iran-kod-e-melli-input): an input for entering Iran's National Code (Kod-e Melli)
- [iran-kod-e-melli-view](components/iran-kod-e-melli-view): a read-only display of Iran's National Code (Kod-e Melli)
- [island-kennitala-input](components/island-kennitala-input): an input for entering Iceland's Kennitala
- [island-kennitala-view](components/island-kennitala-view): a read-only display of Iceland's Kennitala
- [italia-codice-fiscale-input](components/italia-codice-fiscale-input): an input for entering Italy's Codice fiscale (CF)
- [italia-codice-fiscale-view](components/italia-codice-fiscale-view): a read-only display of Italy's Codice fiscale (CF)
- [ityopya-fayda-identification-number-input](components/ityopya-fayda-identification-number-input): an input for entering Ethiopia's Fayda Identification Number (FIN)
- [ityopya-fayda-identification-number-view](components/ityopya-fayda-identification-number-view): a read-only display of Ethiopia's Fayda Identification Number (FIN)
- [kypros-national-passport-number-input](components/kypros-national-passport-number-input): an input for entering Kypros's National Passport Number
- [kypros-national-passport-number-view](components/kypros-national-passport-number-view): a read-only display of Kypros's National Passport Number
- [latvija-personas-kods-input](components/latvija-personas-kods-input): an input for entering Latvia's Personas kods
- [latvija-personas-kods-view](components/latvija-personas-kods-view): a read-only display of Latvia's Personas kods
- [liechtenstein-national-identity-card-number-input](components/liechtenstein-national-identity-card-number-input): an input for entering Liechtenstein's Liechtenstein National Identity Card Number
- [liechtenstein-national-identity-card-number-view](components/liechtenstein-national-identity-card-number-view): a read-only display of Liechtenstein's Liechtenstein National Identity Card Number
- [liechtenstein-passport-number-input](components/liechtenstein-passport-number-input): an input for entering Liechtenstein's Liechtenstein Passport Number
- [liechtenstein-passport-number-view](components/liechtenstein-passport-number-view): a read-only display of Liechtenstein's Liechtenstein Passport Number
- [lietuva-asmens-kodas-input](components/lietuva-asmens-kodas-input): an input for entering Lithuania's Asmens kodas
- [lietuva-asmens-kodas-view](components/lietuva-asmens-kodas-view): a read-only display of Lithuania's Asmens kodas
- [lietuva-pasas-input](components/lietuva-pasas-input): an input for entering Lithuania's Pasas
- [lietuva-pasas-view](components/lietuva-pasas-view): a read-only display of Lithuania's Pasas
- [luxembourg-matricule-input](components/luxembourg-matricule-input): an input for entering Luxembourg's Numero d'Identification Nationale (Matricule)
- [luxembourg-matricule-view](components/luxembourg-matricule-view): a read-only display of Luxembourg's Numero d'Identification Nationale (Matricule)
- [magyarorszag-taj-szam-input](components/magyarorszag-taj-szam-input): an input for entering Hungary's Tarsadalombiztositasi Azonosito Jel (TAJ)
- [magyarorszag-taj-szam-view](components/magyarorszag-taj-szam-view): a read-only display of Hungary's Tarsadalombiztositasi Azonosito Jel (TAJ)
- [malaysia-kad-pengenalan-input](components/malaysia-kad-pengenalan-input): an input for entering Malaysia's MyKad Number (NRIC)
- [malaysia-kad-pengenalan-view](components/malaysia-kad-pengenalan-view): a read-only display of Malaysia's MyKad Number (NRIC)
- [malta-national-identification-number-input](components/malta-national-identification-number-input): an input for entering Malta's Malta National Identification Number
- [malta-national-identification-number-view](components/malta-national-identification-number-view): a read-only display of Malta's Malta National Identification Number
- [malta-passport-number-input](components/malta-passport-number-input): an input for entering Malta's Malta Passport Number
- [malta-passport-number-view](components/malta-passport-number-view): a read-only display of Malta's Malta Passport Number
- [mauritius-national-identity-card-number-input](components/mauritius-national-identity-card-number-input): an input for entering Mauritius's National Identity Card number
- [mauritius-national-identity-card-number-view](components/mauritius-national-identity-card-number-view): a read-only display of Mauritius's National Identity Card number
- [mexico-clave-unica-de-registro-de-poblacion-input](components/mexico-clave-unica-de-registro-de-poblacion-input): an input for entering Mexico's Clave Unica de Registro de Poblacion (CURP)
- [mexico-clave-unica-de-registro-de-poblacion-view](components/mexico-clave-unica-de-registro-de-poblacion-view): a read-only display of Mexico's Clave Unica de Registro de Poblacion (CURP)
- [misr-al-raqm-al-qawmi-input](components/misr-al-raqm-al-qawmi-input): an input for entering Egypt's National Number
- [misr-al-raqm-al-qawmi-view](components/misr-al-raqm-al-qawmi-view): a read-only display of Egypt's National Number
- [nederland-burgerservice-nummer-input](components/nederland-burgerservice-nummer-input): an input for entering Netherlands's Burgerservicenummer (BSN)
- [nederland-burgerservice-nummer-view](components/nederland-burgerservice-nummer-view): a read-only display of Netherlands's Burgerservicenummer (BSN)
- [nederland-identiteitskaart-nummer-input](components/nederland-identiteitskaart-nummer-input): an input for entering Netherlands's Identiteitskaart Nummer
- [nederland-identiteitskaart-nummer-view](components/nederland-identiteitskaart-nummer-view): a read-only display of Netherlands's Identiteitskaart Nummer
- [nederland-paspoort-nummer-input](components/nederland-paspoort-nummer-input): an input for entering Netherlands's Paspoort Nummer
- [nederland-paspoort-nummer-view](components/nederland-paspoort-nummer-view): a read-only display of Netherlands's Paspoort Nummer
- [nigeria-national-identification-number-input](components/nigeria-national-identification-number-input): an input for entering Nigeria's National Identification Number (NIN)
- [nigeria-national-identification-number-view](components/nigeria-national-identification-number-view): a read-only display of Nigeria's National Identification Number (NIN)
- [nihon-kojin-bango-input](components/nihon-kojin-bango-input): an input for entering Japan's Individual Number (My Number)
- [nihon-kojin-bango-view](components/nihon-kojin-bango-view): a read-only display of Japan's Individual Number (My Number)
- [norge-fodselsnummer-input](components/norge-fodselsnummer-input): an input for entering Norway's Fødselsnummer
- [norge-fodselsnummer-view](components/norge-fodselsnummer-view): a read-only display of Norway's Fødselsnummer
- [osterreich-sozialversicherungsnummer-input](components/osterreich-sozialversicherungsnummer-input): an input for entering Austria's Sozialversicherungsnummer (SVNR)
- [osterreich-sozialversicherungsnummer-view](components/osterreich-sozialversicherungsnummer-view): a read-only display of Austria's Sozialversicherungsnummer (SVNR)
- [ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input](components/ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input): an input for entering Uzbekistan's Personal identification number (JShShIR / PINFL)
- [ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-view](components/ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-view): a read-only display of Uzbekistan's Personal identification number (JShShIR / PINFL)
- [pakistan-computerized-national-identity-card-input](components/pakistan-computerized-national-identity-card-input): an input for entering Pakistan's Computerized National Identity Card Number (CNIC)
- [pakistan-computerized-national-identity-card-view](components/pakistan-computerized-national-identity-card-view): a read-only display of Pakistan's Computerized National Identity Card Number (CNIC)
- [peru-documento-nacional-de-identidad-input](components/peru-documento-nacional-de-identidad-input): an input for entering Peru's Documento Nacional de Identidad (DNI)
- [peru-documento-nacional-de-identidad-view](components/peru-documento-nacional-de-identidad-view): a read-only display of Peru's Documento Nacional de Identidad (DNI)
- [pilipinas-philhealth-identification-number-input](components/pilipinas-philhealth-identification-number-input): an input for entering the Philippines' PhilHealth Identification Number (PIN)
- [pilipinas-philhealth-identification-number-view](components/pilipinas-philhealth-identification-number-view): a read-only display of the Philippines' PhilHealth Identification Number (PIN)
- [polska-numer-identyfikacji-podatkowej-input](components/polska-numer-identyfikacji-podatkowej-input): an input for entering Poland's Numer Identyfikacji Podatkowej (NIP)
- [polska-numer-identyfikacji-podatkowej-view](components/polska-numer-identyfikacji-podatkowej-view): a read-only display of Poland's Numer Identyfikacji Podatkowej (NIP)
- [polska-pesel-input](components/polska-pesel-input): an input for entering Poland's PESEL
- [polska-pesel-view](components/polska-pesel-view): a read-only display of Poland's PESEL
- [portugal-numero-de-identificacao-fiscal-input](components/portugal-numero-de-identificacao-fiscal-input): an input for entering Portugal's Número de Identificação Fiscal (NIF)
- [portugal-numero-de-identificacao-fiscal-view](components/portugal-numero-de-identificacao-fiscal-view): a read-only display of Portugal's Número de Identificação Fiscal (NIF)
- [portugal-passaporte-input](components/portugal-passaporte-input): an input for entering Portugal's Passaporte
- [portugal-passaporte-view](components/portugal-passaporte-view): a read-only display of Portugal's Passaporte
- [prathet-thai-lek-prajam-tua-prachachon-input](components/prathet-thai-lek-prajam-tua-prachachon-input): an input for entering Thailand's National Identification Number
- [prathet-thai-lek-prajam-tua-prachachon-view](components/prathet-thai-lek-prajam-tua-prachachon-view): a read-only display of Thailand's National Identification Number
- [qazaqstan-zheke-saikestendiru-nomiri-input](components/qazaqstan-zheke-saikestendiru-nomiri-input): an input for entering Kazakhstan's Individual Identification Number (IIN)
- [qazaqstan-zheke-saikestendiru-nomiri-view](components/qazaqstan-zheke-saikestendiru-nomiri-view): a read-only display of Kazakhstan's Individual Identification Number (IIN)
- [republica-dominicana-cedula-de-identidad-y-electoral-input](components/republica-dominicana-cedula-de-identidad-y-electoral-input): an input for entering the Dominican Republic's Cédula de Identidad y Electoral
- [republica-dominicana-cedula-de-identidad-y-electoral-view](components/republica-dominicana-cedula-de-identidad-y-electoral-view): a read-only display of the Dominican Republic's Cédula de Identidad y Electoral
- [romania-cod-numeric-personal-input](components/romania-cod-numeric-personal-input): an input for entering Romania's Cod Numeric Personal (CNP)
- [romania-cod-numeric-personal-view](components/romania-cod-numeric-personal-view): a read-only display of Romania's Cod Numeric Personal (CNP)
- [romania-pasaport-input](components/romania-pasaport-input): an input for entering Romania's Paşaport
- [romania-pasaport-view](components/romania-pasaport-view): a read-only display of Romania's Paşaport
- [rossiya-snils-input](components/rossiya-snils-input): an input for entering Russia's SNILS Individual Insurance Account Number
- [rossiya-snils-view](components/rossiya-snils-view): a read-only display of Russia's SNILS Individual Insurance Account Number
- [schweiz-ahv-nummer-input](components/schweiz-ahv-nummer-input): an input for entering Switzerland's AHV-Nummer / Numero AVS
- [schweiz-ahv-nummer-view](components/schweiz-ahv-nummer-view): a read-only display of Switzerland's AHV-Nummer / Numero AVS
- [singapore-national-registration-identity-card-input](components/singapore-national-registration-identity-card-input): an input for entering Singapore's National Registration Identity Card number (NRIC/FIN)
- [singapore-national-registration-identity-card-view](components/singapore-national-registration-identity-card-view): a read-only display of Singapore's National Registration Identity Card number (NRIC/FIN)
- [slovenija-emso-input](components/slovenija-emso-input): an input for entering Slovenia's Enotna Matična Številka Občana (EMŠO)
- [slovenija-emso-view](components/slovenija-emso-view): a read-only display of Slovenia's Enotna Matična Številka Občana (EMŠO)
- [slovensko-pas-input](components/slovensko-pas-input): an input for entering Slovakia's Pas
- [slovensko-pas-view](components/slovensko-pas-view): a read-only display of Slovakia's Pas
- [slovensko-rodne-cislo-input](components/slovensko-rodne-cislo-input): an input for entering Slovakia's Rodné číslo (RČ)
- [slovensko-rodne-cislo-view](components/slovensko-rodne-cislo-view): a read-only display of Slovakia's Rodné číslo (RČ)
- [south-africa-identity-number-input](components/south-africa-identity-number-input): an input for entering South Africa's Identity Number
- [south-africa-identity-number-view](components/south-africa-identity-number-view): a read-only display of South Africa's Identity Number
- [sri-lanka-national-identity-card-input](components/sri-lanka-national-identity-card-input): an input for entering Sri Lanka's National Identity Card (NIC) number
- [sri-lanka-national-identity-card-view](components/sri-lanka-national-identity-card-view): a read-only display of Sri Lanka's National Identity Card (NIC) number
- [suomi-henkilotunnus-input](components/suomi-henkilotunnus-input): an input for entering Finland's Henkilötunnus (HETU)
- [suomi-henkilotunnus-view](components/suomi-henkilotunnus-view): a read-only display of Finland's Henkilötunnus (HETU)
- [sverige-personnummer-input](components/sverige-personnummer-input): an input for entering Sweden's Personnummer
- [sverige-personnummer-view](components/sverige-personnummer-view): a read-only display of Sweden's Personnummer
- [taiwan-guomin-shenfenzheng-tongyi-bianhao-input](components/taiwan-guomin-shenfenzheng-tongyi-bianhao-input): an input for entering Taiwan's National Identification Card Number
- [taiwan-guomin-shenfenzheng-tongyi-bianhao-view](components/taiwan-guomin-shenfenzheng-tongyi-bianhao-view): a read-only display of Taiwan's National Identification Card Number
- [tuaisceart-eireann-health-and-care-number-input](components/tuaisceart-eireann-health-and-care-number-input): an input for entering Tuaisceart Eireann Health and Care (H&C) Number unique national healthcare identifier
- [tuaisceart-eireann-health-and-care-number-view](components/tuaisceart-eireann-health-and-care-number-view): a read-only display of Tuaisceart Eireann Health and Care (H&C) Number unique national healthcare identifier
- [turkiye-tc-kimlik-numarasi-input](components/turkiye-tc-kimlik-numarasi-input): an input for entering Turkey's T.C. Kimlik Numarasi
- [turkiye-tc-kimlik-numarasi-view](components/turkiye-tc-kimlik-numarasi-view): a read-only display of Turkey's T.C. Kimlik Numarasi
- [ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-input](components/ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-input): an input for entering Ukraine's Taxpayer Registration Card Number (RNOKPP)
- [ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view](components/ukrayina-reyestratsiyniy-nomer-oblikovoyi-kartky-platnyka-podatkiv-view): a read-only display of Ukraine's Taxpayer Registration Card Number (RNOKPP)
- [united-kingdom-national-health-service-number-input](components/united-kingdom-national-health-service-number-input): an input for entering a UK NHS number
- [united-kingdom-national-health-service-number-view](components/united-kingdom-national-health-service-number-view): a read-only display of a UK NHS number
- [united-kingdom-national-insurance-number-input](components/united-kingdom-national-insurance-number-input): an input for entering United Kingdom's National Insurance Number (NINO)
- [united-kingdom-national-insurance-number-view](components/united-kingdom-national-insurance-number-view): a read-only display of United Kingdom's National Insurance Number (NINO)
- [united-states-social-security-number-input](components/united-states-social-security-number-input): an input for entering a US Social Security number
- [united-states-social-security-number-view](components/united-states-social-security-number-view): a read-only display of a US Social Security number
- [uruguay-cedula-de-identidad-input](components/uruguay-cedula-de-identidad-input): an input for entering Uruguay's Cedula de Identidad Number
- [uruguay-cedula-de-identidad-view](components/uruguay-cedula-de-identidad-view): a read-only display of Uruguay's Cedula de Identidad Number
- [viet-nam-can-cuoc-cong-dan-input](components/viet-nam-can-cuoc-cong-dan-input): an input for entering Viet Nam's Citizen Identification Number (CCCD)
- [viet-nam-can-cuoc-cong-dan-view](components/viet-nam-can-cuoc-cong-dan-view): a read-only display of Viet Nam's Citizen Identification Number (CCCD)
- [yisrael-teudat-zehut-input](components/yisrael-teudat-zehut-input): an input for entering Israel's Teudat Zehut identity number
- [yisrael-teudat-zehut-view](components/yisrael-teudat-zehut-view): a read-only display of Israel's Teudat Zehut identity number
- [zhongguo-jumin-shenfenzheng-haoma-input](components/zhongguo-jumin-shenfenzheng-haoma-input): an input for entering China's Resident Identity Card Number
- [zhongguo-jumin-shenfenzheng-haoma-view](components/zhongguo-jumin-shenfenzheng-haoma-view): a read-only display of China's Resident Identity Card Number

## Design Principles

- **Accessible**: Semantic HTML elements, ARIA roles and attributes, and keyboard navigation built in. Targets WCAG 2.2 AAA.
- **Composable**: Compound components (e.g., Nav + List + ListItem, Table + Head + Body + Row + Data) snap together cleanly.
- **Internationalizable**: All user-facing text comes through props or parameters — no hardcoded strings — so consumers can localize.
- **Batteries-included examples**: We provide complete styled examples for HTML, Svelte, React, Vue, Angular, Blazor, Nunjucks and Alpine.js.
- **Semantic-CSS friendly**: If you like semantic CSS classes (e.g., DaisyUI), you can target each component by its kebab-case class name.
- **Tailwind friendly**: If you like utility CSS classes (e.g., Tailwind), you can layer them on top of the headless components.
- **Headless friendly**: If you bring your own styles, the headless versions give you semantic HTML and ARIA with no visual styling.

## Component name patterns

- \*Bar \*BarButton
  - ActionBar ActionBarButton
  - MenuBar MenuBarButton
  - TabBar TabBarButton
  - TaskBar TaskBarButton
  - ToolBar ToolBarButton
- \*Group \*GroupItem
  - SegmentGroup SegmentGroupItem
- \*Guide \*GuideList \*GuideListItem
  - Tour TourList TourListItem
- \*List \*ListItem
  - CheckList CheckListItem
  - CollectionList CollectionListItem
  - ContentsList ContentsListItem
  - DoList DoListItem
  - DontList DontListItem
  - IconList IconListItem
  - PaginationList PaginationListItem
  - StepList StepListItem
  - SummaryList SummaryListItem
  - ValidationList ValidationListItem
- \*Nav \*List \*ListItem
  - AccordionNav AccordionList AccordionListItem
  - BreadcrumbNav BreadcrumbList BreadcrumbListItem
  - ChatNav ChatList ChatListItem
  - ContentsNav ContentsList ContentsListItem
  - PaginationNav PaginationList PaginationListItem
  - TreeNav TreeList TreeListItem
- \*Select \*SelectOption
  - ThemeSelect ThemeSelectOption
- \*Menu \*MenuItem
  - ContextMenu ContextMenuItem
  - Menu MenuItem
- \*Input \*Link
  - EmailInput EmailLink
  - TelInput TelLink
- \*RadioGroup \*RadioInput
  - ColorRadioGroup ColorRadioInput
  - FiveFaceRatingRadioGroup FiveFaceRatingRadioInput
  - FiveStarRatingRadioGroup FiveStarRatingRadioInput
  - NetPromoterScoreRadioGroup NetPromoterScoreRadioInput
  - RedAmberGreenRadioGroup RedAmberGreenRadioInput
  - RedOrangeYellowGreenBlueRadioGroup RedOrangeYellowGreenBlueRadioInput
- \*Input \*View
  - PostalCodeInput PostalCodeView
  - MeasurementInstanceInput MeasurementInstanceView
- ContainerWith\*
  - ContainerWithFixedWidth
  - ContainerWithFluidWidth
- Table sub-elements: `*TableHead` `*TableBody` `*TableFoot` `*TableRow` `*TableTH` `*TableTD`
  - Table TableHead TableBody TableFoot TableRow TableTH TableTD
  - CalendarTable CalendarTableHead CalendarTableBody CalendarTableFoot CalendarTableRow CalendarTableTH CalendarTableTD
  - DataTable DataTableHead DataTableBody DataTableFoot DataTableRow DataTableTH DataTableTD
  - KanbanTable KanbanTableHead KanbanTableBody KanbanTableFoot KanbanTableRow KanbanTableTH KanbanTableTD
- Table sub-elements (gantt uses HTML element names): `*TableThead` `*TableTbody` `*TableTfoot` `*TableTr` `*TableTh` `*TableTd`
  - GanttTable GanttTableThead GanttTableTbody GanttTableTfoot GanttTableTr GanttTableTH GanttTableTD

## Tracking

- Package: lily
- Version: 0.9.0 (monorepo tag `v0.9.0`; packages are versioned separately)
- Created: 2025-08-09T21:09:52Z
- Updated: 2026-10-30T00:00:00Z
- License: `MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B`, or contact us for other terms (see [LICENSE.md](LICENSE.md))
- Privacy: [PHI.md](PHI.md) — what Lily does with patient data, for a privacy or security review
- Contact: Joel Parker Henderson (joel@joelparkerhenderson.com)

---

Lily™ and Lily Design System™ are trademarks.
