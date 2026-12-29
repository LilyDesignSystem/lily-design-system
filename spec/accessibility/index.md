# Accessibility

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Lily™ targets WCAG 2.2 AAA and follows WAI-ARIA Authoring Practices 1.2, with semantic HTML first and ARIA second, verified by axe-core via Playwright across all seven example apps.

## Scope

This topic covers the accessibility contract: standards (WCAG 2.2 AAA target, WAI-ARIA APG 1.2), the required commitments (keyboard reachability, visible focus, accessible name, no colour-only meaning, deliberate live regions, reduced motion), the common ARIA patterns reference table, and the testing approach with its axe-core baseline.

It does **not** cover: the headless markup and behaviour-boundary rules (see [headless](../headless/index.md)), example-app styling and routes (see [examples](../examples/index.md)), the full test tooling and runner setup (see [testing](../testing/index.md)), or per-component keyboard contracts (those live in each `components/{slug}/AGENTS.md`).

## Principles and rules

- **WCAG 2.2 AAA** is the target across every component, every demo page, every framework.
- **WAI-ARIA Authoring Practices 1.2** patterns are the reference for keyboard interaction, roles, states, and properties. When the APG documents a pattern (Combobox, Tabs, Menu, Tree, Slider, Dialog, Listbox), Lily follows it.
- **Semantic HTML first, ARIA second.** Every component picks the most specific HTML element; ARIA augments where native semantics are insufficient.
- **Keyboard reachability.** Every interactive component is reachable and operable with `Tab`, `Shift+Tab`, `Enter`, `Space`, `Arrow keys`, `Home`, `End`, and `Escape` as appropriate. The keyboard contract is documented in each component's `AGENTS.md`.
- **Visible focus.** Components do not suppress focus rings. Consumer CSS provides the visual style, but the headless component keeps `:focus`, `:focus-visible`, and explicit `tabindex` correct.
- **Accessible name.** Every interactive element has a name visible to assistive technology — via visible text content, `aria-label`, or `aria-labelledby`. Required `label` props enforce this where text alone is insufficient (e.g. `IconButton`, `ChatNav`, `Hero`, `TileMap`).
- **No colour-only meaning.** Status, validity, and selection are conveyed through text, icons, ARIA state, or position — never colour alone (WCAG 1.4.1).
- **Live regions are deliberate.** `role="alert"` and `aria-live` are reserved for dynamic content the user must hear; static labels stay static.
- **Focus not obscured (WCAG 2.2 SC 2.4.11).** A focused control is never entirely hidden by author-created content such as a fixed or sticky bar. Whatever fixes a bar to the viewport (`sticky-promo-banner`, a theme's or app's own fixed header, a bottom navigation) sets `--lily-fixed-bar-block-start` / `--lily-fixed-bar-block-end` on the root to the bar's height. The shared "Focus not obscured" section, appended to all 65 themes and pinned by `bin/check-theme`, turns them into `:where(html) { scroll-padding-block: … }` (zero specificity, `0px` defaults), so the browser scrolls a focused control clear of the bar (the page also needs end padding equal to a bottom bar, since scroll-padding cannot scroll past the document end). Each example app's `e2e/focus-obscured.spec.ts` injects a fixed bottom bar, sets the property, tabs to the last focusable element and asserts its bounding box ends above the bar.
- **Reduced motion.** Headless components do not auto-animate; consumers respect `prefers-reduced-motion` in their CSS.

## Drawn surfaces

A drawn surface is never the only way to read or enter what it shows (WCAG 1.1.1, 2.1.1, 2.5.7). A component that draws
data or takes a drawing (a chart, a map, a pad) pairs it with an equivalent in text or native controls: a data table, a
list, checkboxes or a typed field. The drawing may be `aria-hidden` or `role="img"` only when that equivalent is there.

Every drawn component in the catalog, and its equivalent. A gap is its own task in `tasks.md`. `bin/check-drawn-surfaces`
(in `bin/test`) fails when a `*-chart`, `*-pad` or `*-map` slug is missing from this table, or a row names no
catalog component.

| Component                         | Equivalent                                                                                                                                                | State   |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `area-chart`                      | `dataTable`: a table of the same data, a sibling of the graphic (`.area-chart-data-table`), since `role="img"` hides its descendants                      | Covered |
| `bar-chart`                       | `dataTable`: a table of the same data, a sibling of the graphic (`.bar-chart-data-table`), since `role="img"` hides its descendants                       | Covered |
| `candlestick-chart`               | `dataTable`: a table of the same data, a sibling of the graphic (`.candlestick-chart-data-table`), since `role="img"` hides its descendants               | Covered |
| `choropleth-chart`                | `dataTable`: a table of the same data, a sibling of the graphic (`.choropleth-chart-data-table`), since `role="img"` hides its descendants                | Covered |
| `column-chart`                    | `dataTable`: a table of the same data, a sibling of the graphic (`.column-chart-data-table`), since `role="img"` hides its descendants                    | Covered |
| `composed-chart`                  | `dataTable`: a table of the same data, a sibling of the graphic (`.composed-chart-data-table`), since `role="img"` hides its descendants                  | Covered |
| `funnel-chart`                    | `dataTable`: a table of the same data, a sibling of the graphic (`.funnel-chart-data-table`), since `role="img"` hides its descendants                    | Covered |
| `gauge-chart`                     | `dataTable`: a table of the same data, a sibling of the graphic (`.gauge-chart-data-table`), since `role="img"` hides its descendants                     | Covered |
| `heatmap-chart`                   | `dataTable`: a table of the same data, a sibling of the graphic (`.heatmap-chart-data-table`), since `role="img"` hides its descendants                   | Covered |
| `heatmap-chart-with-year-of-days` | `dataTable`: a table of the same data, a sibling of the graphic (`.heatmap-chart-with-year-of-days-data-table`), since `role="img"` hides its descendants | Covered |
| `line-chart`                      | `dataTable`: a table of the same data, a sibling of the graphic (`.line-chart-data-table`), since `role="img"` hides its descendants                      | Covered |
| `pie-chart`                       | `dataTable`: a table of the same data, a sibling of the graphic (`.pie-chart-data-table`), since `role="img"` hides its descendants                       | Covered |
| `radar-chart`                     | `dataTable`: a table of the same data, a sibling of the graphic (`.radar-chart-data-table`), since `role="img"` hides its descendants                     | Covered |
| `ring-chart`                      | `dataTable`: a table of the same data, a sibling of the graphic (`.ring-chart-data-table`), since `role="img"` hides its descendants                      | Covered |
| `sankey-chart`                    | `dataTable`: a table of the same data, a sibling of the graphic (`.sankey-chart-data-table`), since `role="img"` hides its descendants                    | Covered |
| `scatter-chart`                   | `dataTable`: a table of the same data, a sibling of the graphic (`.scatter-chart-data-table`), since `role="img"` hides its descendants                   | Covered |
| `sunburst-chart`                  | `dataTable`: a table of the same data, a sibling of the graphic (`.sunburst-chart-data-table`), since `role="img"` hides its descendants                  | Covered |
| `sparkline`                       | `label`: the trend in words; with `minimumPoints`, too few readings show `insufficientLabel` as text and no graphic                                       | Covered |
| `signature-pad`                   | `typedNameLabel`: a labelled typed-name field, so drawing is never the only way to sign                                                                   | Covered |
| `body-map`                        | A checkbox for each region; the drawing is `aria-hidden` and a click on it toggles the checkbox                                                           | Covered |
| `tile-map`                        | A labelled `role="group"`, not `role="img"`: each tile names its place and value, read without the drawing                                                | Covered |

## Common ARIA patterns

| Pattern                                                         | When to use                                                                                                       |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `<label for="id">`                                              | Form input labelling. Pair with `id` on the input.                                                                |
| `aria-label`                                                    | Accessible name when no visible label is appropriate (icon-only buttons, region wrappers).                        |
| `aria-labelledby` / `aria-describedby`                          | Link a control to a separate text node — heading, helptext, error message.                                        |
| `aria-invalid` + `aria-errormessage`                            | Form input error state — pair with the message id.                                                                |
| `role="alert"` / `aria-live="polite"` / `aria-live="assertive"` | Announce dynamic content; pick `polite` by default, `assertive` only for `SuperBanner` and similar interruptions. |
| `role="group"` with `aria-label`                                | Group of related controls (`DialGroup`, `Diff`, `PhotoPack`).                                                     |
| `role="region"` with `aria-label`                               | Labelled landmark for a part of the page (`AnnouncementBanner`, `HorizontalScroller`).                            |
| `role="status"`                                                 | Polite live region for indeterminate background activity (`Loading`).                                             |
| Roving tabindex (`tabindex="0"` / `tabindex="-1"`)              | Grid / listbox / toolbar navigation — only the active item is tabbable.                                           |
| `aria-pressed`                                                  | Toggle button on/off state.                                                                                       |
| `aria-expanded`                                                 | Disclosure / accordion / combobox open state.                                                                     |
| `aria-current`                                                  | Current page / step / location inside a nav, list, or breadcrumb.                                                 |
| `aria-modal="true"`                                             | Modal `<dialog>` (also use the `dialog.showModal()` API, not just `open`).                                        |
| `aria-roledescription="..."`                                    | Override the auto-announced role name for specialised widgets (`TileMap`, `ScrollerVideo`).                       |
| `aria-valuenow` / `aria-valuemin` / `aria-valuemax`             | Slider / progress / dial position.                                                                                |

## Testing approach

- Framework headless tests assert that the right ARIA attributes appear on the rendered DOM (label, role, expanded, pressed, valuenow, etc.).
- Manual keyboard sweeps — every demo page in the example subprojects must be completable with the keyboard alone.
- Screen-reader smoke tests — VoiceOver (macOS), NVDA (Windows), JAWS (Windows) at minimum on the major composed example pages.
- Colour-contrast spot checks on the example apps — automated via axe / Lighthouse, manual where colour interacts with state.

### Docs-site sweep (2026-10-06)

A full axe sweep of the docs site — home, catalog, tutorials, accessibility and all 571 component pages, 575 pages,
WCAG 2.0–2.2 A/AA tags, run against the built site with the default theme loaded — reports 0 violations. The sweep
found two real defects, both fixed: error text in 26 of the 45 themes failed contrast (see [theme](../theme/index.md)),
and overflowing hand-written `<pre>` blocks were not keyboard-focusable (`scrollable-region-focusable`). When running
axe against a page whose theme stylesheet loads at runtime, wait for the managed `<link data-lily-theme-picker>` and
let button transitions settle, or axe samples mid-transition colours.

### axe-core baseline (Playwright, spec §11.5)

axe-core / Playwright integration ships across all seven example apps. Rule set: **WCAG 2.0 A+AA, 2.1 A+AA, 2.2 AA**. Per-app baseline (axe-clean routes / total checked), re-verified 2026-09-02 (plan P1-T6), and since 2026-10-29 run in Chromium, Firefox and WebKit (P18-T1) — see [testing](../testing/index.md) for the authoritative, live-maintained table:

| App                        | Clean | Status                                                                                      |
| -------------------------- | ----- | ------------------------------------------------------------------------------------------- |
| svelte-sveltekit-examples  | 31/31 | ✅ full pass (plus a separate full-catalog sweep, 582 pages in three engines on 2026-10-29) |
| react-next-examples        | 31/31 | ✅ full pass                                                                                |
| vue-nuxt-examples          | 31/31 | ✅ full pass                                                                                |
| blazor-web-examples        | 31/31 | ✅ full pass                                                                                |
| html-css-js-examples       | 29/29 | ✅ full pass                                                                                |
| nunjucks-eleventy-examples | 31/31 | ✅ full pass                                                                                |
| angular-examples           | 31/31 | ✅ full pass                                                                                |

## Acceptance criteria

- [x] Every interactive component's keyboard contract is documented in `components/{slug}/AGENTS.md`.
- [ ] Every documented keyboard contract is proved by a test in every library: of the 65 components whose Keyboard section names an APG key, 260 library-component pairs have no key test (`bin/check-coverage` keys column; P12-T5a).
- [ ] The screen-reader matrix (`docs/screen-reader-matrix.md`) has results: 0 of 120 cells filled on 2026-10-30, so Lily Core has no members (`bin/generate-core`; P16-T9).
- [x] Every interactive element has an accessible name via visible text, `aria-label`, or `aria-labelledby`.
- [x] No component suppresses focus rings; `:focus`, `:focus-visible`, and `tabindex` are correct.
- [x] No status, validity, or selection is conveyed by colour alone (WCAG 1.4.1).
- [x] Live regions (`role="alert"`, `aria-live`) are used only for dynamic content the user must hear.
- [x] A fixed or sticky bar never covers the focused control (WCAG 2.4.11): the pinned "Focus not obscured" theme section plus a per-app Playwright case.
- [x] Headless components do not auto-animate; reduced-motion is the consumer's CSS concern.
- [x] axe-core (WCAG 2.0/2.1/2.2 A+AA) passes its full route baseline on all seven example apps: 31/31 for six of them, 29/29 for html-css-js-examples (spec §11.5, re-verified 2026-09-02 plan P1-T6 — see [testing](../testing/index.md) for the live table). This item was stale, not false: it named "six" apps and cited 2026-08-26-era counts (29/29 × 5, 17/17 × 1) from before angular-examples landed and nunjucks-eleventy-examples grew from 17 to 31 routes.

## Hidden text separators (2026-12-17, tasks.md P96-T37, P96-T41)

Visible text and the visually hidden words that follow it are separated by a no-break space, placed first inside the
hidden span (`Change<span class="screen-reader-span">&nbsp;name</span>`). A plain space before or inside the span is lost from
the text Chromium exposes to Orca, which reads the two words as one. The accessible name keeps the space, so a test
of the name alone misses the bug. `e2e/exposed-text.ts` reads the exposed text instead. P96-T41 fixed this in 2,625
files across every catalog, the 94 identifier views, the data-grid link hints and warning-text, and
`hidden-text-separators.browser.ts` now guards it. Pattern: `docs/patterns/speech-separators`. Since P96-T55 the SvelteKit,
Next.js, Nuxt and Angular examples apps each have a `/hidden-text-separators` page of their own views and `warning-text`,
read by `e2e/hidden-text-separators.spec.ts` (Chromium); Solid waits for a `solid-headless` release after 0.7.0, whose
views still end the label with a plain space, and Web Components has no examples app.

## Related topics

- [headless](../headless/index.md) — semantic-HTML-first markup the accessibility contract builds on
- [components](../components/index.md) — per-component ARIA, roles, and keyboard contracts
- [examples](../examples/index.md) — skip-link, landmarks, and keyboard-completable demo flows
- [testing](../testing/index.md) — Playwright, axe-core, and per-framework test suites
- [internationalization](../internationalization/index.md) — consumer-supplied labels that double as accessible names

## Regional accessibility laws and standards (tasks.md P95-T4)

Lily targets **WCAG 2.2 AAA** and **WAI-ARIA APG 1.2** across every component and theme. Most national and regional
public-sector accessibility laws reference WCAG 2.0, 2.1 or 2.2 AA (often via EN 301 549), so meeting Lily's technical
contract covers the component-level markup, keyboard, ARIA and contrast requirements — while legal, editorial and
organisational duties always remain the adopting service's responsibility.

| Region / Jurisdiction | Law or standard                                                        | Technical baseline mapped to WCAG 2.2                                                                           | What stays the adopter's responsibility                                                                                                                                                                |
| --------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| European Union        | EN 301 549, Web Accessibility Directive (2016/2102), Accessibility Act | EN 301 549 Chapter 9 maps directly to WCAG 2.1 AA (subset of Lily's WCAG 2.2 AAA target); future update to 2.2. | Published accessibility statement ([statement recipe](../../recipes/article-layout/accessibility-statement.html)), feedback & enforcement procedure, disproportionate burden review, authored content. |
| France                | RGAA 4.1 (Référentiel général d'amélioration de l'accessibilité)       | 106 criteria mapped to WCAG 2.1 A/AA (subset of WCAG 2.2 AAA); adds French-specific HTML/document checks.       | Mandatory compliance declaration (mention _non/partiellement/totalement conforme_ on home page), multi-year accessibility plan, annual action plan, Défenseur des droits contact.                      |
| United States         | Section 508 of the Rehabilitation Act (Revised 2017)                   | Incorporates WCAG 2.0 A/AA by reference (subset of WCAG 2.2 AAA); Chapter 5 covers software/web apps.           | Service-level ACR/VPAT (see Lily's self-assessed [ACR](../../docs/accessibility-conformance-report.md) as a starting input), agency procurement review, authored content and documents.                |
| Canada                | Accessible Canada Act (ACA) & CAN/ASC-EN 301 549                       | Adopts EN 301 549 (WCAG 2.1 AA, subset of WCAG 2.2 AAA) for federally regulated entities and ICT procurement.   | Multi-year accessibility plan, annual progress reports, public feedback process (including anonymous feedback) and consultation with persons with disabilities.                                        |
| Australia             | Disability Discrimination Act 1992 (DDA) & Digital Service Standard    | Australian Government standard mandates WCAG 2.1/2.2 AA (subset of Lily's WCAG 2.2 AAA target).                 | Agency accessibility statement, alternative-format contact route, user testing with people with disability, and non-HTML document accessibility.                                                       |
| Italy                 | Legge Stanca (Legge 4/2004) & AgID Linee Guida sull'Accessibilità      | References EN 301 549 / WCAG 2.1 AA (subset of WCAG 2.2 AAA), aligned with the EU Web Accessibility Directive.  | Annual AgID _Dichiarazione di accessibilità_ via the AgID portal, _meccanismo di feedback_ link in the site footer, annual accessibility objectives (_obiettivi di accessibilità_).                    |
| Argentina             | Ley 26.653 (Accesibilidad de la Información en las Páginas Web)        | Requires WCAG 2.0 AA (subset of WCAG 2.2 AAA) for national public administration and state-funded web sites.    | Institutional accessibility statement, ONTI compliance review, plain-language and alternative-format contact channel for authored content.                                                             |

## Sources

- [AGENTS/accessibility.md](../../AGENTS/accessibility.md)
- [AGENTS/headless.md](../../AGENTS/headless.md)
- [spec/index.md](../index.md) §4.2 (Accessibility), §11.5 (axe-core audit)

## Live regions in bars and menus (2026-12-13, tasks.md P75-T5)

Badge (with `live` only, since tasks.md P85-T5), StatusLight, Loading, ProgressSpinner, Timer and TimerButton render their own `role="status"`, `role="timer"` or
`aria-live`. Measured with axe 4.14 (`aria-required-children`) on the SvelteKit page `/demos/live-regions-in-bars`:

| Where the status sits                    | Result                                                     |
| ---------------------------------------- | ---------------------------------------------------------- |
| Directly in a `tool-bar`                 | Passes: a toolbar requires no particular children.         |
| Inside a `menu-item` or a tab            | Passes.                                                    |
| As a direct child of a `menu` or tablist | Fails, as does any child that is not an item, live or not. |

So no shared announcer is added. Put a status inside the item it describes ("Inbox" and its badge in one menu item) or
beside the menu or tab bar, never between its items. `e2e/live-regions-in-bars.spec.ts` checks both the passing places and
that a badge moved between the menu items fails. A test that moves nodes waits for hydration first: SvelteKit's hydration
removed a node moved before it finished, and axe then saw nothing to report.

---

Lily™ and Lily Design System™ are trademarks.
