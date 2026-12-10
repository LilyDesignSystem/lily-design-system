# Overview

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Lily™ is a free, open-source, framework-plural design system whose headless layer ships semantic HTML, ARIA, focus, and keyboard behaviour with zero visual decisions, and whose example layer ships complete, styled reference applications.

## Scope

This topic covers what Lily is, its vision, the headless-vs-example layer split, what is in and out of scope, the key facts (catalog size, framework count, accessibility target), and project tracking metadata (version, license, contact).

It does not cover the monorepo directory layout or git-subtree model (see [architecture](../architecture/index.md)), nor the binding principle contracts for headless, accessibility, internationalization, or theme (see those topics).

## Principles and rules

- **Accessible by default.** WCAG 2.2 AAA is the target across every component, demo, and framework; WAI-ARIA Authoring Practices 1.2 is the reference for keyboard, roles, and states.
- **Composable.** Small components snap together into navigation, table, form, and layout patterns.
- **Internationalisable.** Every user-facing string is supplied by the consumer; components hardcode no copy.
- **Worldwide, not national.** The target is every country, region and federation, not just the United States or the United Kingdom. Any standard, protocol, convention, locale or the like must offer equitable capabilities for countries, regions and federations worldwide; the NHS UK default visual reference does not narrow that scope.
- **Framework-plural.** The same canonical catalog is implemented across HTML, Svelte, React, Vue, Angular, Blazor, and Nunjucks.
- **CSS-strategy-agnostic.** Works with semantic CSS, utility CSS (Tailwind), or no CSS at all.
- **Forkable.** Any team can adopt, fork, theme, or extend Lily; the headless layer makes no visual decisions and the example layer is a reference, not a dependency.

### Ranked order (P46-T5, approved by the maintainer 2026-11-24)

When two principles conflict, the higher one wins. Each has a phrasing a reviewer can check and an example.

| Rank | Principle               | Checkable phrasing                                                                                            | Example                                                                                      |
| ---- | ----------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 1    | Worldwide, not national | No shipped code defaults a currency, weekend, English locale or single-region format (`bin/check-worldwide`). | A date helper takes `locale` and `weekStart`; it never assumes Sunday or `en-US`.            |
| 2    | Accessible by default   | Every interactive component has an accessible name, a keyboard contract and a test that sends the key.        | An icon button requires `label`; `bin/check-coverage` fails a key contract with no key test. |
| 3    | Internationalisable     | No user-facing string is built or defaulted inside a component (`bin/check-built-english`).                   | A pager takes `pageLabel(n, total)` from the consumer, not `"Page " + n`.                    |
| 4    | Composable              | A component works alone and inside its family, with no hidden dependence on a sibling's internals.            | `Table` parts nest in any order the HTML allows.                                             |
| 5    | Framework-plural        | A behaviour change lands in the Svelte reference first, then every port (`bin/check-port-parity`).            | A new `Combobox` prop appears in all seven catalogs or has a recorded reason.                |
| 6    | CSS-strategy-agnostic   | The headless layer ships no CSS and names its hooks by class and `data-*`, so any CSS approach works.         | A theme or a Tailwind `@apply` can style `.button` equally.                                  |
| 7    | Forkable                | Nothing in the headless layer requires the example layer, a theme or the docs site.                           | A team copies one component directory into their repo and it still builds.                   |

Why this order: reach and access come before convenience, and a convenience (a default string, a shared style) never justifies excluding a region or a person.

## The two layers

Lily is organised as two complementary layers — each component exists once in the canonical catalog and is realised in both.

| Layer        | Ships                                                                                    | Owns                                   | Does not own                                                        |
| ------------ | ---------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------- |
| **Headless** | Semantic markup, ARIA, focus management, keyboard behaviour, class hooks, `data-*` state | Accessibility and structure            | Colour, spacing, typography, breakpoints, fonts, icons, stylesheets |
| **Example**  | Complete styled reference apps with a full stylesheet, real text, working app shells     | Every visual decision and every string | Nothing imposed on consumers — examples are demonstrations          |

The headless layer is the contract; the example layer is the proof. Adopters can see the system working end-to-end before committing.

## Scope: in and out

**In scope**

- A canonical catalog of **608 components** (`components.tsv`).
- **Seven full-catalog headless component libraries**: HTML, Svelte, React, Vue, Angular, Blazor, Nunjucks — plus an eighth (Web Components) at its full achievable scope since 2026-09-06: 573 of 608 (as of 2026-10-25), the remaining 35 permanently excluded by a real architectural limitation, not backlog.
- **Seven example applications**: HTML+CSS+JS, SvelteKit, Next.js, Nuxt.js, Angular Analog, Blazor Web, Nunjucks Eleventy.
- A CSS style-sheet template (`css-style-sheet-template.css`) declaring every component class hook.
- Per-component documentation under `components/{slug}/`.
- Tooling for listing, scaffolding, syncing, and testing across subprojects (`bin/`).
- Modular project documentation in `AGENTS/*.md`.

**Out of scope**

- Bundled stylesheets in the headless layer.
- A CSS framework dependency (Tailwind / DaisyUI / Bootstrap).
- Data fetching, network state, persistence, or routing.
- Locale-specific formatting (consumer wires `Intl.*` or a library).
- Animation choreography, transitions, motion design.
- Bundled fonts, icon sets, or imagery.
- Hardcoded user-facing strings.

## Key facts

| Fact                                | Value                                                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Canonical components                | 583                                                                                                                                |
| Headless libraries                  | 9: 7 full-catalog (HTML, Svelte, React, Vue, Angular, Blazor, Nunjucks), Web Components (573 of 608), Alpine.js (583, unpublished) |
| Example applications                | 8 (HTML+CSS+JS, SvelteKit, Next.js, Nuxt.js, Angular Analog, Blazor Web, Nunjucks Eleventy, Alpine.js)                             |
| Helper packages                     | 167 (20 per framework for 8 frameworks, `nunjucks-listbox-behavior`, 6 Alpine.js)                                                  |
| Reference themes                    | 57 (`themes/`)                                                                                                                     |
| Accessibility target                | WCAG 2.2 AAA; WAI-ARIA APG 1.2                                                                                                     |
| Default visual reference (examples) | NHS UK design system applied to Lily class names                                                                                   |
| Canonical catalog file              | `components.tsv` (tab-separated: slug, PascalCase name, description)                                                               |

## Tracking

| Field   | Value                                                                                                                                                      |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package | lily                                                                                                                                                       |
| Version | 0.9.0 (latest monorepo tag `v0.9.0`)                                                                                                                       |
| Created | 2025-08-09                                                                                                                                                 |
| Updated | 2026-10-30                                                                                                                                                 |
| License | `MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B` (or contact for other terms; see LICENSE.md) |
| Contact | Joel Parker Henderson <joel@joelparkerhenderson.com>                                                                                                       |

## Acceptance criteria

- [x] Canonical component list defines exactly 608 components in `components.tsv`.
- [x] All 7 full-catalog headless subprojects exist and implement the full catalog; the Web Components catalog states its own 626/661 scope rather than claiming parity.
- [x] All 7 example subprojects exist and implement the full catalog.
- [x] The headless layer bundles no stylesheets, fonts, images, or icons.
- [ ] No component embeds a hardcoded user-facing string.
- [x] WCAG 2.2 AAA is the stated target across every component, demo, and framework.
- [ ] Tracking metadata (version, license, contact) is current and matches `spec/index.md` §14.

## Related topics

- [architecture](../architecture/index.md) — monorepo layout, 23 implementation subprojects, git-subtree fan-out
- [headless](../headless/index.md) — the unstyled, accessible component contract
- [examples](../examples/index.md) — styled reference apps and required routes
- [components](../components/index.md) — the canonical catalog and naming conventions
- [accessibility](../accessibility/index.md) — WCAG 2.2 AAA and WAI-ARIA APG rules
- [frameworks](../frameworks/index.md) — per-framework implementation notes

## Sources

- [spec/index.md](../index.md) — §1 Vision, §2 Scope, §14 Tracking
- [AGENTS.md](../../AGENTS.md)
- [AGENTS/lily.md](../../AGENTS/lily.md)

---

Lily™ and Lily Design System™ are trademarks.
