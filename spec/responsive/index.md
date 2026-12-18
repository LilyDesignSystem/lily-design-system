# Responsive

> Lily Design System™ specification — topic doc. All topics: [spec index](../index.md).

**Summary.** Responsive behaviour is a CSS concern that lives in the themes and the consumer's stylesheet, never in the headless components. The rules are mobile first, intrinsic sizing before breakpoints, `rem` breakpoints, logical properties and reflow at 320 CSS pixels and 400% zoom.

## Scope

This topic covers the rules for writing responsive CSS in Lily's reference themes and example apps, and how those rules are checked. The binding short form is [AGENTS/responsive.md](../../AGENTS/responsive.md).

It does **not** cover: the headless markup rules (see [headless](../headless/index.md)), token shape and `data-theme` switching (see [theme](../theme/index.md)), the test runners (see [testing](../testing/index.md)), or text direction (see [internationalization](../internationalization/index.md)).

## Principles and rules

- **Mobile first** for new CSS. Base rules are the narrow layout; queries use `min-width`.
- **Intrinsic sizing before breakpoints.** `minmax()`, `min()`, `clamp()`, `flex-wrap` and `repeat(auto-fit, …)` first; a breakpoint only where the layout changes in kind.
- **`rem` breakpoints.** The 65 themes use `48rem` (Tailwind's `md`), so they follow the viewer's font size. `px` breakpoints are not used.
- **Container queries for components, viewport queries for page shells.** Done in the themes (P15-T2): the three grail-layout regions are containers; `card` is not, because inline-size containment collapses it in a shrink-to-fit parent. A component outside a grail region has no container and keeps its wide layout.
- **Logical properties** so right-to-left needs no second stylesheet; `bin/check-theme` rule 34 keeps the themes to them ([spec/theme](../theme/index.md#right-to-left-2026-12-18-tasksmd-p95-t12)).
- **No `100vw` widths** on `body` or full-width blocks.
- **Reflow (WCAG 1.4.10) and resize (1.4.4).** No horizontal page scroll at 320 CSS pixels; usable at 400% zoom. Wide content scrolls inside its own labelled, focusable region.
- **The author never sets text below `1rem`; a reader may choose smaller.** Fluid values are for spacing only. Smaller text is a person's own choice through the text-size picker, kept per person and never the default, and clinical values keep a `0.75rem` floor: see [User-chosen small text](#user-chosen-small-text-2026-12-17-tasksmd-p96-t40).
- **Text expansion.** Layouts must survive labels 30 percent longer than English (Welsh runs 20 to 30 percent longer); the sweep tests it at 320px (`lang="cy"`, no document-level scroll, no clipped label).
- **Fluid spacing tokens.** `--space-fluid-gutter` (container and main padding) and `--space-fluid-section` (stack and grid gaps) are `clamp()` values with a `1rem` floor that grow with the viewport. They are DTCG 2025.10 `dimension` tokens in `themes/tokens/*.json` whose `$value` is the floor, with the fluid parameters under `$extensions["com.lilydesignsystem"]`, emitted by `bin/generate-theme-tokens`; `bin/check-theme` rule 11 requires every `clamp()` in a theme to start with a `rem` floor. The three practitioner NHS themes keep their dense fixed spacing.
- **`(hover: none)` and `(pointer: coarse)`** decide touch affordances, not viewport width.
- **Headless stays clean.** No media or container queries, `vw`/`vh` units or breakpoint literals in a component ([theme](../theme/index.md)).

## Breakpoint table

`@media` cannot read a custom property, so a `--lily-breakpoint-md` token would not work. The numbers are written
down here instead, in `rem` (Tailwind's scale, so adopters moving between systems see no surprises), and
`bin/check-theme` rejects any viewport `@media` width in a theme that is not in the table.

| Name  | Width   | Used today                                                                |
| ----- | ------- | ------------------------------------------------------------------------- |
| `sm`  | `40rem` | NHS Wales for patients: a primary button in a form goes full width (DHCW) |
| `md`  | `48rem` | All 65 themes: `grail-layout` is one column (left aside above `main`)     |
| `lg`  | `64rem` | All 65 themes: `grail-layout` right aside drops below `main`              |
| `xl`  | `80rem` | unused                                                                    |
| `2xl` | `96rem` | unused                                                                    |

A new breakpoint is a change to this table and to `BREAKPOINTS_REM` in `bin/check-theme`, in the same commit.
Container queries ( `@container` ) size a component, not the page, and are not in this table.

## Current state of the themes

Measured 2026-10-28 over `themes/*.css`: every theme has one `@media (max-width: 48rem)` query, so they are
desktop-first today, not mobile first; NHS Wales for patients adds a `40rem` one. All 57 use
`max-width: calc(100vw - 1rem)` to cap a popup, which is allowed (the `100vw` rule is about widths of `body` and
full-width blocks). Moving the themes to `min-width` queries is not planned: the rule binds new CSS, and a rewrite of
65 themes needs its own task.

## Where each rule is verified

| Rule                    | Check today                                                                                                                                                                                                                                                                                                               | Planned                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| No horizontal overflow  | Six-width sweep in every example app: 320 (reflow), 375, 768, 1280, 2560, plus 320 at deviceScaleFactor 4 (400% zoom emulation); a 60-character unbroken string in a `summary-list` and a `data-table` at 320px; grail-layout DOM order equals visual order at 320, 768 and 1280 (`e2e/responsive.spec.ts`, P15-T6/T7/T8) | none                                 |
| Breakpoints in `rem`    | `bin/check-theme` rule 9, against the table above                                                                                                                                                                                                                                                                         | none                                 |
| `container-type` set    | `bin/check-theme` rule 8; the section is pinned across all 65 themes                                                                                                                                                                                                                                                      | none                                 |
| Fluid values have floor | `bin/check-theme` rule 11; `bin/generate-theme-tokens --check`                                                                                                                                                                                                                                                            | none                                 |
| No `100vw` on `body`    | none                                                                                                                                                                                                                                                                                                                      | `bin/check-theme` (P15-T1 follow-up) |
| Text zoom not blocked   | `bin/check-text-zoom`: no `maximum-scale` / `user-scalable=no` viewport, no `px` root font size (P96-T40)                                                                                                                                                                                                                 | none                                 |
| Headless has no queries | Forbidden-literal list in [AGENTS/theme.md](../../AGENTS/theme.md), reviewed by hand                                                                                                                                                                                                                                      | none                                 |

## Acceptance criteria

- [x] `AGENTS/responsive.md` states the rules and is loaded by `AGENTS.md`.
- [x] This topic is listed in the spec index.
- [x] `bin/check-theme` rejects `px` and off-table viewport breakpoints in `themes/*.css`.
- [ ] `bin/check-theme` rejects `100vw` widths on `body` and full-width blocks.
- [x] The rules are reflected in the Lily skills ([agent-skills](../agent-skills/index.md)).

## A table in a grid column (2026-11-22, tasks.md P42-T5)

A table whose whole-word headers are wider than the screen (themes 0.7.0 keeps header words whole) widens a 320px page unless **both** hold:
the column can shrink, which a bare `1fr` track cannot (`minmax(0, 1fr)`), and the table is in a labelled `horizontal-scroller`. Measured on
four headers: `1fr` alone, `1fr` with the scroller, and `minmax(0, 1fr)` without it all overflow by 20px; only the two together fit. The fix
is the page's, never a theme's: a theme cannot make a `1fr` track shrink, and `display: block` on a table would strip its semantics. The
HTML examples app's `e2e/themes-320.spec.ts` holds it: a record list, a table in its scroller, a disclosure and long values in links and
code, in all 65 themes at 320px, plus the four combinations above. Plain text is not wrapped by the themes (only table cells, links, code
and identifier views are), so a long unbroken value belongs in one of those.

## Staff density (2026-12-17, tasks.md P96-T6)

Renamed the same day by P96-T34 (below): the staff density is now `data-density="high"`, with `data-density="compact"` its
deprecated alias until 1.0, and `data-target-size="enhanced"` replaces `data-density="touch"` in what follows.

Staff applications edit several fields on one page. `data-density="compact"` on a page or region opts it into the themes'
shared "Staff density" section: DHCW's mobile type scale at every width (the Roadmaps ADR-010), as rem sizes with unitless
line heights: body 1rem on 1.5 (16 on 24), the h1 2rem on 1.1875 (32 on 38), `small` 0.875rem on 20/14 (14 on 20). The sizes
are also variables (`--lily-staff-font-size-heading` and its line height, and so on), so a heading's level stays independent of
its size. Buttons in the scope are 2.5rem (40px); a button that itself carries `data-density="compact"` is a 2rem (32px)
compact action. Only the `--lily-button-*` variables are set, never a size, so under a coarse pointer and inside
`data-density="touch"` the 44px floor still wins (`bin/check-theme` rule 28). Outside the scope nothing changes, so public
pages keep the theme's full sizes. A nested `data-density` of another value ends the scope for targets; text it inherits
keeps the scope's size. Recipe: `recipes/button/staff-density.html`.

## Density and target size (2026-12-17, tasks.md P96-T34)

Maintainer decisions, 2026-12-17. `data-density` mixed two things: spacing density (`data-density="compact"`, the staff
density above, and `data-density="comfortable"`, added the same day for 40px checkboxes) and hit-area size
(`data-density="touch"`, forcing 44px targets). A page could not ask for a dense staff editor with touch-sized targets,
and a stylus user on a pen tablet, which reports `(pointer: coarse)`, could not have a dense screen at all. So they are now
two attributes, each on `<html>` or on any element, the nearest value of each winning through `@scope`'s lower boundary.

**Target size.** `data-target-size` is named after WCAG 2.2: `data-target-size="minimum"` is SC 2.5.8 Target Size
(Minimum), 24 by 24 CSS pixels on every interactive hook, checkboxes and radios included; `data-target-size="enhanced"` is
SC 2.5.5 Target Size (Enhanced), 44 by 44, whatever the pointer. `minimum` never lowers a larger floor (a coarse pointer, an
`enhanced` region, a roomier density): it is written without `@scope`, in a layer nested in `lily`, so the theme's own sizes
and every scoped floor beat it. `data-density="touch"` is a deprecated alias of `data-target-size="enhanced"` until 1.0.

**Density.** `data-density` takes seven values, densest to roomiest, read with the attribute, never bare
(`data-density="high"` is denser, as `data-text-size="large"` is larger):

| value                    | for                                                                                                       | smallest interactive target                                                                                                                                                | under `(pointer: coarse)`                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `data-density="highest"` | a stylus or a mouse, extreme clinical density                                                             | 24px (2.5.8 minimum): 1.75rem actions, 1.5rem compact actions, each at least 24px                                                                                          | exempt from the 44px floor; never below 24px |
| `data-density="higher"`  | very dense clinical screens                                                                               | 28px: 2rem actions, 1.75rem compact                                                                                                                                        | 44px floor                                   |
| `data-density="high"`    | the staff editor: 32px compact actions, a 24px checkbox, the ADR-010 type scale (the staff density above) | 32px: 2.5rem actions, 2rem compact                                                                                                                                         | 44px floor                                   |
| `data-density="normal"`  | the theme's default; an explicit value resets a region inside a denser or roomier one                     | the theme's own (40px buttons in most themes)                                                                                                                              | 44px floor                                   |
| `data-density="low"`     | roomy form choices: the 40px checkbox (the unreleased `comfortable`, renamed with no alias)               | 44px (2.75rem)                                                                                                                                                             | 44px                                         |
| `data-density="lower"`   | roomier still                                                                                             | 48px (3rem), the checkbox included                                                                                                                                         | 48px                                         |
| `data-density="lowest"`  | an accessibility level for hand mobility, eye and cognitive disorders                                     | 56px (3.5rem, grows with text size), at least 1rem between adjacent targets, WCAG 1.4.12 text spacing (line height 1.5, paragraph spacing 2em, letter 0.12em, word 0.16em) | 56px                                         |

Rationale:

- **Each step is visibly different** from its neighbours, in size or spacing; the browser test compares every pair.
- **Text never shrinks.** The three dense levels share the staff type scale (body 1rem), because text below 1rem is
  forbidden; they differ in their actions. `lowest` leaves the text size alone, so the Text Sizes picker composes with it,
  and every size in it is a rem that grows with the text.
- **Sizes are `max(px, rem)`** where a pixel bound matters, so a practitioner theme's smaller root (14px) never takes a
  target below its floor: `low` is `max(44px, 2.75rem)`, a dense checkbox `max(24px, 1.5rem)`.
- **`data-density="highest"` is an adopter's opt-in** that gives up AAA SC 2.5.5 for stylus precision: staff tools on pen
  devices, never public pages. It is the one level the coarse-pointer floor exempts, never below 24px (AA SC 2.5.8). Any
  other `data-density` inside it brings the floor back, and `data-target-size="enhanced"` still applies inside it.
- **Dense levels change only the button's variables** (`--lily-button-*`), never a size property, so a real floor always
  wins (`bin/check-theme` rule 28). The roomier levels set real `min-inline-size` and `min-block-size`, since they only
  raise targets.
- **`lowest`'s gaps** are margins (`margin-block` and `margin-inline-end` of 1rem), with `max-inline-size` reduced by the
  same 1rem so a full-width field never overflows; at 320px with a 200% text size nothing scrolls sideways.
- **Nearest wins for text too:** `data-density="normal"` brings back the body's text size (kept as a length in
  `--lily-body-font-size`), the theme's buttons and normal letter and word spacing; a level nested in `lowest` drops its
  text spacing.
- **Themes may tune** the sizes through `--lily-staff-*` and `--lily-density-*` variables. `bin/check-theme` rule 22 keeps the
  `enhanced`, `touch` and coarse floors (exempting `highest` alone) and the 24px `minimum` floor; rule 30 keeps `highest` at
  24px or more, `low`, `lower` and `lowest` at 44, 48 and 56px in pixels, `lowest`'s gap at 1rem with its text spacing, and
  fails `data-density="comfortable"`.

Aliases until 1.0: `data-density="compact"` (published) for `data-density="high"`, and `data-density="touch"` for
`data-target-size="enhanced"`. Recipes: `recipes/button/staff-density.html`, `recipes/checkbox-input/sizes.html` and
`recipes/button/density-levels.html`. Tests: `lily-design-system-svelte-headless/browser-tests/density-target-size-themed.browser.ts`
(every level in every theme, coarse pointers in light, dark and both DHCW themes).

## User-chosen small text (2026-12-17, tasks.md P96-T40)

Doctors ask for extreme density, text as small as 8px, so a whole ward list fits on one screen. The maintainer's decision
(2026-12-17): **the author never sets text below `1rem`; a user may choose a smaller size for themselves.**

- **Author.** No theme rule, page default, density scope (`data-density`, P96-T6 and P96-T34) or component sets body text
  under `1rem`. The staff scale's `small` (0.875rem, P96-T6) was set before this decision and is left for the theme work to
  reconcile; nothing new goes below `1rem` by the author's hand.
- **Reader.** The `text-size-picker` offers ten steps, `largest` to `tiniest` (`TEXT_SIZE_STEPS`). The three after `smallest`
  are `tiny` (75%), `tinier` (62.5%) and `tiniest` (50%, 8px on a 16px browser). They are `USER_CHOSEN_SIZES`: a person
  chooses one and it is kept like any other choice (`storageKey`, or the app's cookie), but an author's `defaultValue` among
  them throws a `RangeError`, and with nothing chosen the picker skips them (`"medium"`, then `"normal"`, then the first other
  size, else none). Their names come from the consumer: `textSizeLabels(pack)` gives them in English; the other 63 packs await
  drafts ([label-packs](../label-packs/index.md#text-size-names)).
- **Clinical values.** `<time>`, `<data>` and the clinical view components (doses, units, dates, identifiers) never render below
  `0.75rem` (12px at the browser's default), whatever step is chosen, because a misread dose or decimal point causes harm. The
  themes set this floor (a separate task); a theme must measure it against the browser's size, not against a root the picker
  has already shrunk: a user-chosen step that scales the root `font-size` also shrinks `rem`, so `max(0.75rem, …)` would fall to
  6px at `tiniest`. Either apply the user-chosen steps below the root (a `--lily-text-scale` on `body`, leaving `rem` alone) or
  write the floor in a unit the step does not scale.
- **Zoom.** Browser zoom must still enlarge everything (WCAG 1.4.4): no `maximum-scale` or `user-scalable=no` in a viewport
  `<meta>`, and no root `font-size` in `px` (the steps are percentages of the browser's size, `bin/check-theme` rule 13).
  `bin/check-text-zoom`, in `bin/test`, fails either in any tracked page, template or stylesheet.
- **Pairs with** `data-density="highest"` (P96-T34): the density level packs the layout; the text step is the person's.

Done in the themes (2026-12-17, P96-T40): every theme maps all ten steps, `tiny`, `tinier` and `tiniest` included
(`bin/check-theme` rule 13), as percentages of the browser's size on the root, as the other seven are, so spacing and text
both follow and browser zoom still works. Each step also sets `--lily-text-scale`, its share of the browser's size, and the
shared "Clinical value floor" section gives `<data>`, `<time>`, the clinical views, the record list items and every national
identifier view `font-size: max(calc(0.75rem / var(--lily-text-scale, 1)), 1em)`: the division undoes the step, so the floor
is 0.75 of the browser's size at every step, `smallest` (80%) included, which a plain `0.75rem` would miss (`bin/check-theme`
rule 32). A clinical value keeps its own size where that is larger. Tested in all 74 themes at every step by Svelte's
`browser-tests/clinical-value-floor-themed.browser.ts` (Chromium, Firefox and WebKit). Whether an app offers the three steps is
its own choice: the picker bar's default sizes stay the seven, since only English has names for the new three so far.

## Related topics

- [stephcraft-lessons](../lessons/stephcraft/index.md) — the review these rules and the planned work come from
- [theme](../theme/index.md) — where responsive CSS lives
- [headless](../headless/index.md) — the zero-CSS boundary
- [accessibility](../accessibility/index.md) — WCAG 1.4.4 and 1.4.10
- [testing](../testing/index.md) — the responsive sweep

## Sources

- [AGENTS/responsive.md](../../AGENTS/responsive.md)
- [WCAG 2.2: Reflow (1.4.10)](https://www.w3.org/TR/WCAG22/#reflow)
- [WCAG 2.2: Resize Text (1.4.4)](https://www.w3.org/TR/WCAG22/#resize-text)

---

Lily™ and Lily Design System™ are trademarks.
