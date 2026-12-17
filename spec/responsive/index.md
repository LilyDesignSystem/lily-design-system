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
- **Logical properties** so right-to-left needs no second stylesheet.
- **No `100vw` widths** on `body` or full-width blocks.
- **Reflow (WCAG 1.4.10) and resize (1.4.4).** No horizontal page scroll at 320 CSS pixels; usable at 400% zoom. Wide content scrolls inside its own labelled, focusable region.
- **Text stays at or above `1rem`;** fluid values are for spacing only.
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

Staff applications edit several fields on one page. `data-density="compact"` on a page or region opts it into the themes'
shared "Staff density" section: DHCW's mobile type scale at every width (the Roadmaps ADR-010), as rem sizes with unitless
line heights: body 1rem on 1.5 (16 on 24), the h1 2rem on 1.1875 (32 on 38), `small` 0.875rem on 20/14 (14 on 20). The sizes
are also variables (`--lily-staff-font-size-heading` and its line height, and so on), so a heading's level stays independent of
its size. Buttons in the scope are 2.5rem (40px); a button that itself carries `data-density="compact"` is a 2rem (32px)
compact action. Only the `--lily-button-*` variables are set, never a size, so under a coarse pointer and inside
`data-density="touch"` the 44px floor still wins (`bin/check-theme` rule 28). Outside the scope nothing changes, so public
pages keep the theme's full sizes. A nested `data-density` of another value ends the scope for targets; text it inherits
keeps the scope's size. Recipe: `recipes/button/staff-density.html`.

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
