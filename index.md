# Lily Design System™

[![Test coverage](docs/coverage-badge.svg)](docs/coverage.md)

Lily is a free, open source set of web components without styles. The components bring the semantic HTML, the ARIA and the
keyboard behaviour; you bring the look, or use one of the 74 themes. There are 674 of them, the same in ten web frameworks.

![A component-detail page from the SvelteKit example app, styled with the NHS UK visual reference](assets/images/example-styled.png)

![The same breadcrumb markup with no stylesheet: a browser-default ordered list](assets/images/example-unstyled.png)

## Install

| Framework      | Command                                                  |
| -------------- | -------------------------------------------------------- |
| Svelte         | `npm install @lilydesignsystem/svelte-headless`          |
| React          | `npm install @lilydesignsystem/react-headless`           |
| Vue            | `npm install @lilydesignsystem/vue-headless`             |
| Angular        | `npm install @lilydesignsystem/angular-headless`         |
| Solid          | `npm install @lilydesignsystem/solid-headless`           |
| Web Components | `npm install @lilydesignsystem/web-components-headless`  |
| HTML           | `npm install @lilydesignsystem/html-headless`            |
| Nunjucks       | `npm install @lilydesignsystem/nunjucks-headless`        |
| Alpine.js      | `npm install alpinejs @lilydesignsystem/alpine-headless` |
| Blazor         | `dotnet add package LilyDesignSystem.Blazor.Headless`    |

Then follow [getting started in five minutes](https://lilydesignsystem.com/getting-started/), which shows a labelled field, a
button and a theme in each framework. [INSTALL.md](INSTALL.md) has the requirements and more examples. You can also copy the
HTML of any component from [the catalog](https://lilydesignsystem.com/components/) and install nothing.

## What to install for what you need

The names are for Svelte. For another framework, change `svelte` to its name; for Blazor, `svelte-data-grid` is
`LilyDesignSystem.Blazor.DataGrid`. [The catalog](docs/catalog.md) says which framework has which package.

| I need…                                               | Install, beside the framework's package above                                |
| ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| a form with labels, hints and errors                  | nothing more: `Form`, `Field`, `TextInput`, `ErrorSummary`                   |
| a page that already looks finished                    | `@lilydesignsystem/themes`, then import `@lilydesignsystem/themes/light.css` |
| a menu for the reader's theme, language or text size  | `@lilydesignsystem/svelte-picker-bar`                                        |
| a table to read                                       | nothing more: `Table` and its parts                                          |
| a table to sort, filter, edit and page through        | `@lilydesignsystem/svelte-data-grid`                                         |
| Lily tables on a TanStack Table you already have      | [a recipe](docs/patterns/tanstack-table/index.md)                            |
| a date or time field with a calendar                  | `@lilydesignsystem/svelte-date-time-picker`                                  |
| a calendar, a Gantt chart or a kanban board           | `@lilydesignsystem/svelte-calendar`, `-gantt-chart` or `-kanban-board`       |
| the components' words in 64 languages (mostly drafts) | `@lilydesignsystem/svelte-locale-translations`                               |
| a national identity or health number                  | `@lilydesignsystem/svelte-headless-identifiers`                              |

Not sure which component? [Answer two questions](https://lilydesignsystem.com/components/choose/).

## What is proven, and what is not

- **Tested.** Every component has tests in each framework, and the example apps run in Chromium, Firefox and WebKit with an
  automated accessibility check. Automated checks find only some accessibility faults.
- **Not proven with screen readers.** The target is WCAG 2.2 AAA, but no component has recorded results with real screen readers
  yet, so none has reached [Lily Core](docs/core.md), our name for the proven set. Read the
  [accessibility statement](docs/accessibility-statement.md) before you rely on it.
- **No public adopters yet.** [docs/adopters.md](docs/adopters.md) is empty. Tell us if you use Lily.
- **Before 1.0.** A minor version may break something, so pin exact versions ([support policy](MAINTAINERS.md#support-policy)).
- **Contrast.** The light and dark themes must pass 4.5:1. The other themes follow their own source, and
  [their results](docs/theme-contrast.md) are published.
- **Translations.** English is reviewed. The other 63 languages are machine drafts for a native speaker to check.
- **Early.** The [Swift](lily-design-system-swift), [Kotlin](lily-design-system-kotlin) and [.NET MAUI](lily-design-system-maui)
  libraries hold a small clinical and core subset.

## How the pieces fit

- **Catalog**: 674 named components (486 core and 188 national identifiers), in [components.tsv](components.tsv).
- **Headless libraries**: the catalog as unstyled components, one package per framework.
- **Helpers**: 202 helper packages, each one a whole interaction such as a data grid, a calendar or a theme picker.
- **Themes**: 74 stylesheets in [themes/](themes), such as NHS, GOV.UK, USWDS, Fluent, and plain light and dark.
- **Examples**: styled apps you can run, listed below.
- **Skills**: 38 [Claude Skills](https://code.claude.com/docs/en/skills), instructions that teach an AI agent to use Lily.

Which one to reach for: [how the pieces fit](https://lilydesignsystem.com/how-the-pieces-fit/). Why they are built this way:
[spec/headless](spec/headless/index.md).

## Packages and examples by framework

| Framework      | Components                                             | Example app                                                         |
| -------------- | ------------------------------------------------------ | ------------------------------------------------------------------- |
| Svelte         | [headless](lily-design-system-svelte-headless)         | [SvelteKit](lily-design-system-svelte-sveltekit-examples)           |
| React          | [headless](lily-design-system-react-headless)          | [Next.js](lily-design-system-react-next-examples)                   |
| Vue            | [headless](lily-design-system-vue-headless)            | [Nuxt](lily-design-system-vue-nuxt-examples)                        |
| Angular        | [headless](lily-design-system-angular-headless)        | [Analog](lily-design-system-angular-examples)                       |
| Solid          | [headless](lily-design-system-solid-headless)          | [Solid](lily-design-system-solid-examples)                          |
| Web Components | [headless](lily-design-system-web-components-headless) | none                                                                |
| HTML           | [headless](lily-design-system-html-headless)           | [HTML, CSS and JavaScript](lily-design-system-html-css-js-examples) |
| Nunjucks       | [headless](lily-design-system-nunjucks-headless)       | [Eleventy](lily-design-system-nunjucks-eleventy-examples)           |
| Alpine.js      | [headless](lily-design-system-alpine-headless)         | [Alpine.js](lily-design-system-alpine-examples)                     |
| Blazor         | [headless](lily-design-system-blazor-headless)         | [Blazor Web](lily-design-system-blazor-web-examples)                |
| Swift          | [library](lily-design-system-swift)                    | [Swift](lily-design-system-swift-examples)                          |
| Kotlin         | [library](lily-design-system-kotlin)                   | none                                                                |
| .NET MAUI      | [library](lily-design-system-maui)                     | [MAUI](lily-design-system-maui-examples)                            |

Web Components has 639 of the 674: the other 35 cannot be custom elements, because HTML allows only certain elements inside a
table or a list. Every component and helper package, with links: [docs/catalog.md](docs/catalog.md).

## Principles

- **Accessible**: semantic HTML first, ARIA where HTML is not enough, and every control usable by keyboard.
- **Any language**: every word a person reads comes from you, through a prop. The components contain no English.
- **Any style**: one stable class name per component, so plain CSS, Tailwind or a semantic framework can style it.
- **Composable**: parts snap together by name, such as `BreadcrumbNav`, `BreadcrumbList` and `BreadcrumbListItem`
  ([the patterns](AGENTS/components.md)).

## For AI agents

- Building with Lily: [lily-design-system-skill](lily-design-system-skill), with one skill or more per framework, and five
  playbooks for installing, adding a component, writing a theme, leaving Bootstrap and composing a service. All 38 are in
  [spec/agent-skills](spec/agent-skills/index.md), with [a guided tour](https://lilydesignsystem.com/skills/).
- Working on Lily: [lily-design-system-maintainer-skill](lily-design-system-maintainer-skill) and [AGENTS.md](AGENTS.md).
- A map for any language model: [llms.txt](llms.txt) and [llms.json](llms.json)
  ([how they are kept](spec/llms-json-and-llms-txt/index.md)).
- How AI is used to build Lily, and what it may not do: [AI_STATEMENT.md](AI_STATEMENT.md) and [GOVERNANCE.md](GOVERNANCE.md).

## Work on Lily

- [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/developing.md](docs/developing.md): set up, test and change it.
- [spec/index.md](spec/index.md): the living specification, one topic per page.
- [tasks.md](tasks.md): the open work. [docs/open-decisions.md](docs/open-decisions.md): what waits for the maintainer.
- [CHANGELOG.md](CHANGELOG.md): what changed. Releases go only through a workflow that a person approves, with npm provenance
  ([trusted publishing](spec/trusted-publishing/index.md)).

## About

- Contact: Joel Parker Henderson (joel@joelparkerhenderson.com). Collaboration and feedback are welcome.
- Privacy and patient data: [PHI.md](PHI.md)
- Security: [SECURITY.md](SECURITY.md)
- License: `MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B`, or
  contact us for other terms ([LICENSE.md](LICENSE.md))

---

Lily™ and Lily Design System™ are trademarks.
