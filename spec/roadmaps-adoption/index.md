# Roadmaps adoption blueprint, assessed (2026-12-16)

An advisory blueprint for Lily and the DHCW Roadmaps apps, written by another AI agent (Gemini, in the Antigravity CLI) for
the maintainer on 2026-12-16, made no edits. It had two tracks: A, changes to Lily; B, Roadmaps adopting them. This page
records what Lily takes from track A, checked against the code on 2026-12-16. Track B is the Roadmaps team's own work, in
their repository; Lily does not plan it.

## Decisions the maintainer made in that session

- **Three-tier theme packaging (option 2B).** `@lilydesignsystem/themes` exports a tokens-only stylesheet, a controls
  stylesheet with the shared primitives, and the full theme. Lily makes this for every theme, not DHCW alone (the worldwide
  rule), and generates the two smaller tiers from the full theme so the three cannot drift (P93-T1, P93-T2).
- **RecordEditor renders through Field's contract with both class hooks (option 3).** Inside P87-T1, each field carries
  `field` and `record-editor-field`, `field-label` and `record-editor-label`, `field-description` and `record-editor-hint`,
  `field-error` and `record-editor-error`, so a theme's Field rules apply and existing `record-editor-*` selectors keep
  working (P93-T3).

## Track A against Lily's tasks

| Blueprint                                                                                        | In Lily                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1 one modal engine, opener after a Safari click, `checkVisibility`, stack, `isTopModal`         | P87-T14, as written there. Its `modalStack` that sets lower dialogs `inert` repeats P85-T22.                                                                               |
| A1 `wrapTab` option for a script Tab trap                                                        | **Declined.** The maintainer decided on 2026-12-16 to keep the browser's Tab behaviour (components/dialog/AGENTS.md). An application that wants a wrap keeps its own.      |
| A2 every theme rule in `@layer lily`                                                             | P90-T1.                                                                                                                                                                    |
| A2 a focused link white on white when hovered, visited or pressed                                | **Done for links** (19bafc84fc: the two DHCW themes and both NHS Wales themes, with a browser test). Focused buttons that are hovered are still to measure, under P87-T15. |
| A2 dropdown-menu popup rules, record-editor rules, the collapsible strut, forced-colours pressed | P87-T15. Joined controls' inset focus ring: P90-T3.                                                                                                                        |
| A2 `--contrast` over the header link states                                                      | P87-T15 (already listed).                                                                                                                                                  |
| A3 `placeFloating` script fallback                                                               | P87-T16: only if docs/supported-browsers.md lists a browser without CSS anchor positioning.                                                                                |
| A3 DropdownMenu `menuLabel`, close on Tab; Tooltip element trigger; TextAreaInput `autoResize`   | P87-T16 (the trigger is P85-T10).                                                                                                                                          |
| A3 SearchInput: first Escape clears, second reaches the dialog                                   | **Done** in Svelte (2026-12-16), with a browser test in a modal dialog. The example with one translated clear button and no duplicate native clear icon is P93-T6.         |
| A4 three tiers                                                                                   | P93-T1, P93-T2.                                                                                                                                                            |
| A5 dual hooks                                                                                    | P93-T3, inside P87-T1.                                                                                                                                                     |
| A5 `fieldMessages`, `characterCounterMessages`, `recordEditorMessages`                           | **Done** (the label packs' `forms` section, 2026-12-16). `timeoutDialogMessages` and a number formatter you can pass to `labelsFor`: P93-T4.                               |
| A5 a native Welsh review of `cy-001`                                                             | A human reviewer's task; Lily marks the pack unreviewed until then.                                                                                                        |
| A5 a space before `ScreenReaderSpan`                                                             | P93-T5.                                                                                                                                                                    |
| A5 bilingual preview and no-script skip link recipes                                             | P93-T7.                                                                                                                                                                    |
| A5 skills inside the packages                                                                    | P88-T2.                                                                                                                                                                    |

The blueprint's "already shipped" table matched the code: `disabledFocusable`, Field's words and `as="fieldset"`,
CharacterCounter's `threshold` and `format`, Splitter's `unitSize`, the optional labels, Expander and AlertDialog hooks,
RecordEditorDialog unmounted when closed, and the label-pack plural and formatter cache.

## Tiers, in detail

**Both exist** (checked 2026-12-31), under other names and in finer pieces: the split entries of P96-T3 ship
`{theme}/tokens.css` and `{theme}/controls.css` for all 74 themes, cut from the full theme, with `bin/check-theme-entries`
failing when a rule is lost, changed or in two entries. Rule 14 of `bin/check-dtcg-tokens` holds the exact upstream colours. A bare
`<button>` gets a smallest size only, which the check now enforces. The plan below is kept as it was written.

- **Tokens** (`themes/tokens/{slug}.css`): the two token layers `lily-theme-default` and `lily-theme-selected`, as each theme
  already writes them, generated by `bin/generate-theme-tokens` from `themes/tokens/{slug}.json`. No `@font-face` and no
  preload: a font stack names the font, and the host loads it (with `font-display: swap`, measuring the preload as Roadmaps
  did). Where a theme promises exact parity with an upstream, a test compares its stated hex values with the rendered colour.
- **Controls** (`themes/controls/{slug}.css`): focus, buttons and their densities, fields and search, the header and phase
  banner, status surfaces (badge, alert, field error), dialog and menu surfaces, in `@layer lily`. Cut from the full theme
  by section markers, never written by hand; a check fails when the full theme is not tokens plus controls plus the rest.
- **Full** (`themes/{slug}.css`): unchanged for adopters.

---

Lily™ and Lily Design System™ are trademarks.
