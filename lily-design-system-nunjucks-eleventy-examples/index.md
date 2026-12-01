# Lily Design System™ - Nunjucks Eleventy Examples

A browsable example website that demonstrates every Lily Design System
component rendered through the
[`@lilydesignsystem/nunjucks-headless`](../lily-design-system-nunjucks-headless)
macros and dressed in the NHS UK Design System's look and feel.

## What it is

- A static site built with [Eleventy](https://www.11ty.dev/)
- Every Lily™ component styled with CSS that recreates NHS UK visual
  tokens: colours, typography, spacing, focus state, page template
- One demo page per component, plus composed page templates showing
  components working together
- Zero framework coupling — the output is plain HTML + CSS + a tiny
  bit of progressive-enhancement JavaScript

## What it demonstrates

- How to consume the headless Nunjucks macros in a real project
- How to configure Nunjucks with an additional `FileSystemLoader`
  path so macros from a peer package resolve transparently
- How to theme Lily's class names (e.g. `.button`, `.alert`,
  `.care-card`) to match a specific visual language — in this case,
  NHS UK
- How to structure a design-system documentation site with demo
  pages, composed templates, and an accessible page template

## Prerequisites

- Node.js 26+
- PNPM

## Commands

```bash
pnpm install
pnpm dev     # Eleventy dev server on http://localhost:8080
pnpm build   # produce static site in _site/
pnpm test    # Playwright (same as pnpm test:e2e; this app has no unit tests)
```

## Your first page: an enquiry with two outcomes

A worked example you can edit (tasks.md P57-T2): a question page that leads to two destinations, each with a way back.
It uses the site's shared layout and two Lily macros, and works with JavaScript turned off.

| What you see                | URL                            | File to edit                         |
| --------------------------- | ------------------------------ | ------------------------------------ |
| The question and two links  | `/appointment-enquiry/`        | `src/appointment-enquiry/index.njk`  |
| Outcome 1: make a new one   | `/appointment-enquiry/make/`   | `src/appointment-enquiry/make.njk`   |
| Outcome 2: change or cancel | `/appointment-enquiry/change/` | `src/appointment-enquiry/change.njk` |

How a file becomes a page:

- `layout: layouts/page.njk` wraps the page in the site's header, skip link, `<main>` and footer
  (`src/_includes/layouts/`), and prints `title` as the page's `<h1>`. To change a heading, change `title:`.
- A file named `index.njk` is served at its folder's URL. The two outcomes set `permalink:` to choose theirs.
- `{% from "components/back-link/macro.njk" import backLink %}` loads a Lily macro, and
  `{{ backLink({ href: "/appointment-enquiry/", text: "Back to your enquiry" }) }}` renders it. Each macro's parameters
  are in the comment at the top of its `macro.njk`.
- The two outcomes are plain links, so no form, session or server is needed. A real service that has to remember an
  answer needs its own routes and storage: see [docs/patterns/book-an-appointment.md](../docs/patterns/book-an-appointment.md).

Try it:

1. `pnpm dev`, then open http://localhost:8080/appointment-enquiry/ and follow both links and their back links.
2. In `src/appointment-enquiry/make.njk`, change `title: Make a new appointment` to `title: Book a new appointment`.
   The dev server rebuilds and reloads; the heading changes.
3. `pnpm build` writes the same pages to `_site/appointment-enquiry/`, which any static host can serve.
4. `pnpm exec playwright test e2e/appointment-enquiry.spec.ts` follows both paths with JavaScript off. If you renamed
   the heading, update the test too.

## Source of components

This project imports components from its sibling subproject:

```njk
{% from "components/button/macro.njk" import button %}
{{ button({ text: "Save", type: "submit" }) }}
```

The Eleventy config adds `../lily-design-system-nunjucks-headless` to
the Nunjucks search path, so the import above resolves to the
headless macro file without any copy-in step.

## NHS UK references

- [NHS UK Design System](https://service-manual.nhs.uk/design-system)
- [Styles — Page Template](https://service-manual.nhs.uk/design-system/styles/page-template)
- [Styles — Typography](https://service-manual.nhs.uk/design-system/styles/typography)
- [Styles — Focus State](https://service-manual.nhs.uk/design-system/styles/focus-state)
- [NHS Identity — Colours](https://www.england.nhs.uk/nhsidentity/identity-guidelines/colours/)
- [NHS UK frontend repository](https://github.com/nhsuk/nhsuk-frontend)

## Related projects

- [Lily Design System](../) — parent project
- [Nunjucks Headless](../lily-design-system-nunjucks-headless/) —
  the headless component library this site styles
- [HTML Headless](../lily-design-system-html-headless/)
- [Svelte Headless](../lily-design-system-svelte-headless/)
- [Angular Headless](../lily-design-system-angular-headless/) — Angular 20 equivalent
- [Angular Analog Examples](../lily-design-system-angular-examples/) — Angular + Analog.js equivalent

## License

MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0, or contact us for more.

## Contact

Joel Parker Henderson (joel@joelparkerhenderson.com)

---

Lily™ and Lily Design System™ are trademarks.
