# Lessons from the Roadmaps integration (planned work)

## Summary

On 14 December 2026 the Roadmaps staff editor team built on Svelte 5.60.2, `@lilydesignsystem/svelte-headless` 0.15.0
and a local build of `@lilydesignsystem/svelte-record-editor` 0.1.0, and wrote down 37 findings (the maintainer's file
`lily-integration-feedback.md`, beside the repository; no upstream issues were filed). It is the first report from a
team using the record editor, the NHS Wales DHCW themes and the Svelte components together in one product, so it tests
the contracts rather than the demos.

Assessed 2026-12-15. Each finding was checked against the code before it was given a verdict. The headline:

- **One defect contradicts Lily's own documentation.** The theme-picker's guide and its preloading example say every
  theme scopes its tokens to `:root[data-theme="<slug>"]`, so preloaded themes switch by the attribute alone. In fact
  every theme's token block is `:where(:root, :root[data-theme="<slug>"])`; plain `:root` always matches, so with two
  themes loaded the last stylesheet wins whatever `data-theme` says. The team's Light-then-Dark test stayed dark for
  every selection. Fix it in all 67 themes.
- **Two live-region defects break Lily's own rule** that live regions are deliberate. `Badge` always renders
  `role="status"`, so a list of existing tags makes one live region per tag; and an empty `Alert` or status region
  gets whitespace, so it is not empty when a note arrives later.
- **The record editor needs eight small, general additions**, all within its "closed set, consumer owns the data"
  contract: a fields wrapper for a pinned footer, a submit intent, an error prefix, option `lang`, a slot beside a
  control, custom fields that draw their own label, a validation baseline separate from the defaults, an item parser,
  and server-side errors.
- **Several components need a visible name instead of a required string**, so bilingual visible text is not overwritten
  by a second label: `RadioInput`, `CheckboxInput`, `Form`, `TextInput` and `Table`.
- **The rest is recipes and examples**, mostly about fitting the DHCW themes into an application that already has its
  own CSS.

## Verdicts

Adopt: build it. Adapt: build a smaller or different version. Recipe: documentation and an example, no new API.
Decline: not now, with the reason.

### Record editor

| #   | Finding                                                  | Verdict              | What                                                                                                                                                                                                                                                                                            |
| --- | -------------------------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Custom fields render their own label, hint and error     | Adopt                | A field flag `ownLabel`: the editor draws no label, hint or error for that field and passes their ids, the label, hint and message, and the focus target id to the custom drawer. Test: no duplicate label or error, and the description reaches the focus target.                              |
| 2   | A scrollable fields container; a secondary submit intent | Adopt                | Wrap the fields in `<div class="record-editor-fields">` (a new stable sub-class), so CSS can scroll it under a pinned footer inside the form; no `form=` attribute or `aria-owns` needed (finding 18). `confirm(intent)` from the actions slot, `intent` in both results; Enter is the primary. |
| 3   | A localised screen-reader prefix on errors               | Adopt                | `errorPrefix` renders `<span class="record-editor-error-prefix">` inside the error, before the message; the consumer's CSS hides it visually. Test in English and Welsh.                                                                                                                        |
| 4   | Option language; a swatch beside the selected value      | Adopt                | `lang` on a choice option, rendered on `<option>`. The swatch uses the slot of finding 5. Native `<select>` stays.                                                                                                                                                                              |
| 5   | Date helpers next to the control                         | Adopt                | An `adjacent` slot after each control, with the field's value and `change` (a Today button, a swatch). An attribute value may be a function, read again when the control takes focus, so `max` is today after midnight. Partial dates stay `badInput`.                                          |
| 6   | A new record's defaults apart from its baseline          | Adopt                | `createRecordDraft(fields, values, { baseline })`: validators' "changed" and the patch compare with the baseline; Cancel returns to `values`. A new record passes `baseline: {}`, so a prefilled title is validated and sent; an existing one keeps its legacy exemption.                       |
| 7   | List parsing for item validators                         | Adopt                | `maxItemCodePoints(n, message, { parse })` and the same `parse` for the unchanged-item exemption.                                                                                                                                                                                               |
| 8   | Publish the package and test a clean install             | Needs the maintainer | Publishing goes through `publish.yml` with production approval. Add a clean-install check (pack, install in a scratch SvelteKit app, build for client and server).                                                                                                                              |
| 14  | Server refusals                                          | Adopt                | `draft.reject(errors)`: sets errors from a failed write, returns the first in field order; the editor focuses it, read-only or not. The draft values stay, so a retry sends the current values.                                                                                                 |
| 15  | Busy controls                                            | Recipe               | Already built (`aria-disabled`, confirm ignored by click and Enter). Add the Enter case to the tests and an example of an asynchronous write.                                                                                                                                                   |
| 24  | Modal interoperability for `RecordEditorDialog`          | Recipe               | Document the top-layer limit (a portal-rendered warning sits under a modal `<dialog>`), how to use `RecordEditor` inside a consumer-owned dialog, and a Playwright test of focus return and cancel.                                                                                             |

### Headless components

| #   | Finding                                                | Verdict | What                                                                                                                                                                                                                                  |
| --- | ------------------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 9   | Expander: custom trigger, focus, mounted aria-controls | Adapt   | `aria-controls` only while the region is mounted (a defect); an option to focus the first field on opening and the trigger on closing. A custom trigger is finding 27's snippet.                                                      |
| 10  | Tag input: inner input attributes, paste parser        | Adopt   | `inputAttributes` and a `parse` function for comma and multi-line paste.                                                                                                                                                              |
| 11  | Badge: opt out of `role="status"`                      | Adopt   | A defect against "live regions are deliberate": `live` prop, `role="status"` only when set. Done 2026-12-15, approved as breaking: no role by default, `role="img"` with a `label`, `role="status"` with `live`, in all ten catalogs. |
| 12  | An editable outline control                            | Decline | Not now: one consumer, and the hard parts (nesting, paste, serialisation) are the consumer's. Revisit with a second user; the Org editor is the nearest Lily piece.                                                                   |
| 16  | Alert and status: a truly empty live region            | Adopt   | No whitespace in an empty region, so a note added later is announced.                                                                                                                                                                 |
| 17  | Tooltip trigger attachment                             | Adapt   | A Svelte attachment for the trigger (hover, focus, Escape, one tooltip at a time), after the native-popover decision for tooltips is recorded.                                                                                        |
| 20  | Alert: role only, no `aria-live`                       | Adopt   | `live={null}` omits `aria-live` and keeps the role, so a modal manager can hide the region; tested before and during a modal.                                                                                                         |
| 21  | Alert: heading level and actions                       | Adopt   | `headingLevel` and an `actions` slot under the message.                                                                                                                                                                               |
| 26  | DropdownMenu trigger snippet and positioning hooks     | Adopt   | A `trigger` snippet (icon, hidden label, endonym with its own `lang`); open on the checked item; `data-*` hooks for CSS anchor positioning.                                                                                           |
| 27  | Collapsible: a custom disclosure button                | Adopt   | `summary` accepts a snippet; actions beside the trigger stay outside `<summary>`, so editing never toggles.                                                                                                                           |
| 28  | ClipboardCopyButton customisation                      | Adopt   | A `copy` callback (renew a session, then copy the latest text), a manual-selection fallback, a feedback duration, the timer cleared on unmount.                                                                                       |
| 29  | RadioInput and CheckboxInput: visible labels           | Adopt   | `label` optional when `aria-labelledby` is given or the input has an `id` with a `<label for>`; a missing name still throws.                                                                                                          |
| 32  | Menu: opening focus policy                             | Adopt   | Pointer opening focuses the menu; Enter and ArrowDown the checked or first item; ArrowUp the last; Escape returns to the trigger. Follows the APG menu button.                                                                        |
| 33  | Splitter: keyboard step and resize end                 | Adopt   | `step`, Home and End, an Enter action, and `oncommit` once after a drag (pointer cancel and lost capture included); listeners only while dragging.                                                                                    |
| 34  | Form, TextInput and Table: visible names               | Adopt   | As 29: `aria-labelledby` or a `<caption>` instead of `label`.                                                                                                                                                                         |
| 36  | Dismissible feedback with a pauseable timer            | Recipe  | Timers belong to the consumer ("components do not handle animation choreography"); a recipe with pause on hover and focus, warnings that stay, and a static note.                                                                     |

### Themes (NHS Wales DHCW Light and Dark)

| #      | Finding                                                        | Verdict        | What                                                                                                                                                                                                                                                                                                                                      |
| ------ | -------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 13     | Theme selection depends on stylesheet order                    | Adopt (defect) | Every theme's token block becomes `:where(:root:not([data-theme]), :root[data-theme="<slug>"])`: still zero specificity, so consumer overrides win; without the attribute the last theme loaded applies; with it, the named theme wins in either order. `bin/check-theme` pins it; a Playwright test loads Light and Dark in both orders. |
| 19, 25 | Tokens apart from component styles; dimensions in an app shell | Adapt          | Measure first: which theme rules size bare elements (the header grew from 82 to 168 px). Then a documented `@layer` order and a tokens-only file per theme, generated, not hand-kept.                                                                                                                                                     |
| 30, 31 | Compact DHCW form examples; a whole page switching palettes    | Recipe         | Examples with 24 px checkboxes and the three message types in both themes, and a page that maps its own page, heading, surface and fixed-header utilities to the theme, with a test of computed colours.                                                                                                                                  |

### Recipes and examples

| #   | Finding                              | What                                                                                               |
| --- | ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| 22  | Joined buttons in a narrow container | Pressed state and focus on one button when labels wrap; long translated labels.                    |
| 23  | Loading state for card lists         | One announcement for the list, skeletons `aria-hidden`, the same grid as loaded cards.             |
| 35  | Responsive directory rows            | A table that becomes a labelled list on phones, one set of row actions, an expanded row kept open. |
| 37  | Rail tooltips in a scrolling sidebar | Content with its own `lang`, kept open across the gap, Escape, placement on scroll.                |

## Second report (15 December 2026)

The team added a verified theme workaround and nine findings on record editing, action menus, dialogs and navigation.
Assessed 2026-12-15:

| #   | Finding                                                                         | Verdict             | What                                                                                                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 38  | A supported palette export (from the verified workaround)                       | Recipe              | `themes/tokens/{slug}.json` (DTCG) is the export; document it, and a recipe that maps base, primary, link and focus tokens to a host's own variables under its light and dark classes.                                                     |
| 39  | Accept part of a saved draft                                                    | Adopt               | `draft.accept(values)` moves the baseline of the given fields only; what did not save stays changed, so a retry sends only it. For a set, the caller passes the baseline with the saved items applied.                                     |
| 40  | A focusable disabled Button                                                     | Adopt               | `Button` `disabledFocusable`: `aria-disabled="true"`, keeps `aria-describedby` and the tab stop, swallows click, Enter and Space, and never submits its form. All catalogs.                                                                |
| 41  | An anchored Menu near a viewport edge                                           | Adapt               | With P85-T8: `data-*` hooks for CSS anchor positioning with `position-try` fallbacks above or below; a class hook on `MenuGroup` headings; focus on the menu when every item is unavailable.                                               |
| 42  | Keep focus while resolving conflicts                                            | Recipe              | A scrollable dialog where each decision removes a row: focus to the next decision, the previous one at the end, then the final confirmation; long Welsh labels, both DHCW themes, 320 px.                                                  |
| 43  | Initial and return focus targets on Dialog                                      | Adopt               | `initialFocus` and `returnFocus` (a function, for an opener that unmounted or a navigation), as `RecordEditorDialog` has. All catalogs.                                                                                                    |
| 44  | Drawer dismissal, scroll lock and exit animation                                | Adapt               | An opt-in `closeOnBackdrop` that tells a backdrop click from a click in the panel. Scroll lock and the exit animation are CSS recipes (`:has(dialog[open])`, `@starting-style`, reduced motion).                                           |
| 45  | Semantic headings in AlertDialog                                                | Adopt               | `headingLevel` (default unchanged), keeping the accessible description. All catalogs.                                                                                                                                                      |
| 46  | A scrollable form dialog with a nested confirmation; modal inside a hidden root | Recipe and research | The recipe keeps the header and actions visible and returns focus after a cancelled confirmation. A native modal inside a subtree a modal manager hid inherits `aria-hidden`: document it, and decide whether Lily offers a portal target. |

## Third report (15 December 2026): Dialog

Six findings on `Dialog` from svelte-headless 0.15.0, assessed 2026-12-15:

| #   | Finding                                                        | Verdict             | What                                                                                                                                                                                                                                      |
| --- | -------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 47  | A name change clears `open`                                    | Defect, fixed       | With the rest props spread, Svelte re-applied `open={undefined}` on any update and removed the attribute the browser set. A modal now renders no `open` attribute at all.                                                                 |
| 48  | A mandatory recovery action                                    | Adopt, Svelte       | `dismissible={false}`: Escape and `cancel` leave it open. A browser may still close a modal on a second Escape with no user activation between; `close` keeps the binding in step. No backdrop dismissal exists to turn off.              |
| 49  | A visible heading names it                                     | Adopt, Svelte       | `label` is optional when `aria-labelledby` is given; an empty label renders no `aria-label`. The dev warning still fires when neither names it.                                                                                           |
| 50  | Closing a lower dialog stole focus from the top one            | Defect, fixed       | Focus returns to the opener only when it was inside the dialog that closed (or was lost to the body). Shared by the seven modal overlays through `modalDialog`.                                                                           |
| 51  | A late `close` from a destroyed dialog dismissed its successor | Defect, fixed       | The `close` handler ignores an element no longer in the page, in Dialog and the six other modal overlays.                                                                                                                                 |
| 52  | Keep a dialog modal until its exit animation ends              | Adapt, with P85-T16 | Joins the exit-animation work: a way for the caller to finish an exit transition before the modal is released, and focus resolved against the updated DOM. Until then, an outro on the content keeps the native modal, as the team found. |

## Fourth report (15 December 2026): the Roadmaps analysis

The team's own log of candidates (`docs/analysis/lily-design-system.md` in the Roadmaps repository), written against
`svelte-headless` 0.15.0 and the DHCW themes at `221f63eb55` and `8494dad9fa`. Each finding was checked against the themes
and the Svelte components.

| #   | Finding                                         | Verdict             | Notes                                                                                                                                                                                                                                                                                                    |
| --- | ----------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 53  | `[class$="-input"]` misses a class list         | Defect, fixed       | In all 67 themes, 2,150 suffix selectors matched the end of the `class` attribute, so `class="search-input layout"`, and a component's own `class="search-input "` when no class is passed, lost every rule. Each is now `:is([class$="x"], [class*="x "])`; `bin/check-theme` rule 26 keeps it.         |
| 54  | The DHCW link colour is replaced                | Defect, fixed       | The shared, unlayered "Link colour" rule replaced the DHCW themes' `#005AA8` in their token layers. A theme's own colour is now `--lily-theme-link`, which the shared rule keeps. A bare `<a>` is the adopter's (`a { color: var(--lily-link) }`); the migration guide said the theme styles every link. |
| 55  | Palette precision: `#1a355c` against `#1b365d`  | Adapt               | The OKLCH tokens are rounded to three places. Where a theme promises hex parity, emit enough precision to round-trip, and test the conversion.                                                                                                                                                           |
| 56  | Button size variables                           | Adopt               | Block size and padding join the `button` component-scoped variables, so a 40px primary and a 32px compact button sit side by side; the 44px default stays.                                                                                                                                               |
| 57  | Inverse header and a neutral phase banner       | Adapt               | The DHCW theme describes a blue header band but `.header` is the surface colour. A recipe: a header on the brand colour with its foreground and focus colours, and a phase banner that is not a warning.                                                                                                 |
| 58  | Incremental adoption beside Tailwind            | Adopt, recipe       | The layer order (`lily-theme-default`, `lily-theme-selected`, `lily`) beside Tailwind's layers, and mapping chosen JSON tokens to local variables.                                                                                                                                                       |
| 59  | The practitioner theme's 28px minimum is 24.5px | Defect, fixed       | `1.75rem` on its 14px root is 24.5px; the minimums are now `2rem`, 28px.                                                                                                                                                                                                                                 |
| 60  | Focus kept through a busy action                | Adopt, with P85-T15 | `disabledFocusable` with `aria-busy`: one request for repeated clicks, Enter and Space, and focus stays put.                                                                                                                                                                                             |
| 61  | A visible external label names every input      | Adopt               | P85-T6 covered five components; 35 more Svelte inputs (`SearchInput` among them) still require a `label` that replaces a `<label for>`.                                                                                                                                                                  |
| 62  | Static labels: Badge and InsetText              | Done, docs          | Badge is live only when asked (P85-T5). `InsetText`'s `role="note"` can be removed with `role={undefined}`; document it.                                                                                                                                                                                 |
| 63  | AlertDialog styling hooks                       | Adopt, with P85-T10 | `alert-dialog-title`, `alert-dialog-description` and `alert-dialog-content` classes on the inner elements.                                                                                                                                                                                               |
| 64  | Tailwind source detection in SvelteKit          | Adopt, recipe       | `@source` for the package, so a class only the components render (`skip-link`) survives a production build.                                                                                                                                                                                              |

1. The theme defect (13), since it contradicts the documentation and affects every theme.
2. The shared draft (6, 7, 14), which every record-editor port gets at once.
3. The Svelte record editor (1 to 5), then the five ports, before the HTML, Nunjucks, Alpine.js and Blazor ports start.
4. The live-region defects (11, 16, 20).
5. Visible names (29, 34), then the component additions, Svelte first, each ported to the other catalogs.
6. Recipes and examples.

Publishing (8) waits for the maintainer's approval of the publish run; Badge's default (11) was approved and is done.

Plan: [plan.md](../../../plan.md#phase-85--lessons-from-the-roadmaps-integration-2026-12-15). Tasks:
[tasks.md](../../../tasks.md#phase-85--lessons-from-the-roadmaps-integration-2026-12-15).
