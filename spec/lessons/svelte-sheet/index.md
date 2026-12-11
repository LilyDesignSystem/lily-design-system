# Lessons from svelte-sheet and svelte-draw (planned work)

## Summary

A review on 2026-12-11 of two Svelte 5 libraries by the same author:

- [svelte-sheet](https://github.com/klementine-net/svelte-sheet) (`@klementine/svelte-sheet` 0.6.1, MIT, commit
  `4763d4a`), a spreadsheet. It has a formula engine that follows Google Sheets (33 functions), cells kept as records,
  undo, CSV and its own JSON file format, and a grid that draws it all.
- [svelte-draw](https://github.com/klementine-net/svelte-draw) (`@klementine/svelte-draw` 0.1.2, MIT, commit
  `5b31e41`), an infinite canvas whose record store svelte-sheet's cells live in.

Both split the work the same way. An engine in plain TypeScript runs in Node, and its editor has one method for each
thing a person does. A thin Svelte layer draws what the editor holds. Saving and syncing are one seam: a diff of records
tagged `user` or `remote`. Both are young (created November 2026, "API will change without notice"). Both are written
by AI agents and say so, and both keep an unusually honest `FEATURES.md`, which marks each feature Yes, Partly or No and
says how each part was checked.

They are not candidates for Lily to adopt or wrap. Each ships a stylesheet, English default labels and a `scheme`
prop, and each is one framework's application component, not a headless part. A formula engine is out of Lily's scope:
"formula evaluation engines" belong to the consumer in the [data-grid cell types](../../../lily-design-system-svelte-data-grid/spec/cell-types/index.md).
Lily's `data-grid` helper already has much of what svelte-sheet's grid has: cell editing with undo and redo,
virtualization, CSV, TSV and Excel export with formula text defused, copy to clipboard, a formula cell type, type-ahead,
and a `readonly` mode.

The lessons are smaller and sharper:

- a number typed with a decimal comma, which Lily's number editor reads as `NaN`;
- an undo that can overwrite someone else's later change;
- typing to start editing, with input methods;
- tests that compare state kept up to date step by step with state worked out fresh;
- stored state that survives a change of shape;
- from svelte-draw, the rule that a drawn surface is never the only way in, and a choice that follows the person from
  one tab to the next.

Nothing here is built yet. The tasks are in [tasks.md](../../../tasks.md#phase-80--lessons-from-svelte-sheet-and-svelte-draw-2026-12-11).

## Scope

### In scope

- svelte-sheet's grid, editor and engine, read from its README, its package README and `FEATURES.md`, compared with
  Lily's `data-grid` helper (Svelte as the reference, nine ports).
- svelte-draw's store, persistence, collaboration seam and accessibility statement, compared with Lily's pickers and the
  drawn components (`signature-pad`, `body-map`, the charts).

### Explicitly out of scope

- A spreadsheet or a whiteboard component in Lily. Formulas, ranges, inserted rows, shapes, pages and a minimap are an
  application's, not a headless catalog's.
- A sync server, conflict rules or presence. svelte-sheet and svelte-draw leave these to the app too.
- tldraw, which svelte-draw names as its inspiration. svelte-draw says it contains no tldraw code, and Lily reads none.

## Limits of the review

Read: both top-level READMEs, both `FEATURES.md` files, and both package READMEs, as served on 2026-12-11. Not read: the
source code, the tests and the documentation site. Not run: the demos. Claims about how the libraries behave are their
own words. Claims about Lily come from its specs and code at `origin/main` on 2026-12-11.

## What they do well

| Practice                                   | Where                                                                                                           | Lily today                                                                                                |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| An editor with one method per human action | `editor.select`, `type`, `key`, `undo`, driven by 60 tests in Node with no browser                              | Pure modules (`edit-history.ts`, `grid-navigation.ts`, `typeahead.ts`) unit-tested; agrees                |
| Numbers typed in the reader's language     | "a number typed with a decimal comma is one where that is usual"                                                | `Number(draft)`: `1,5` is `NaN` (item 1)                                                                  |
| Undo takes back only your own change       | diffs carry a source; `remote` changes are not undone                                                           | undo writes the earlier value whatever the cell holds now (item 2)                                        |
| One entry field keeps the focus            | composed and dictated text opens the cell like a key                                                            | F2, Enter or a double click opens; letters do type-ahead (item 3)                                         |
| State checked against a fresh copy         | 2,400 random steps; the editor reads the same as one given the same records fresh                               | `stress.test.ts` runs seeded random data, but compares no kept-up-to-date state to a fresh one (item 4)   |
| Stored documents checked on load           | svelte-draw saves a version, leaves bad records out and has a `migrate` step                                    | `storageKey` keeps widths, hidden columns and sort; how it treats old or bad data is unspecified (item 5) |
| Honest accessibility status                | "Screen readers: Partly … not audited, and nobody listened to it"; "shapes are not reachable without a pointer" | the same honesty in specs; the screen-reader matrix is still empty                                        |
| CSV that a spreadsheet will not run        | a leading apostrophe on text that would be a formula                                                            | already done (`safe`, default on), for CSV, TSV and the clipboard; agrees                                 |
| Forced colours                             | a state shown by a shade becomes a frame in a contrast theme                                                    | the themes use `SelectedItem` and `Highlight` under `forced-colors`; agrees                               |
| Tabs of one browser kept in step           | svelte-draw: IndexedDB plus a channel between tabs                                                              | a picker's choice made in one tab is not seen by another open tab until it reloads (item 7)               |

## What Lily declines, and why

- **English default labels.** svelte-sheet's grid says six things in English unless `labels` is passed. svelte-draw's
  tool names "are English and travel with the plugins". Lily ships no default text
  ([internationalization.md](../../../AGENTS/internationalization.md)).
- **A shipped stylesheet and a `scheme` prop.** Light, dark and colours are the theme's in Lily, never a component prop
  ([theme.md](../../../AGENTS/theme.md)).
- **"The focus stays in one entry field" as the grid's model.** A spreadsheet needs it, because it is always one keystroke
  from typing. Lily's grid follows the APG grid with a roving `tabindex`, so each cell is a real focus target and widgets
  inside cells work. Item 3 takes the useful part, typing to edit, without the model.
- **A fixed palette ("there is no orange") and pictures kept as data URLs.** These are a whiteboard's choices. Lily's
  colours are tokens the theme sets.
- **The name.** Lily's `sheet` is an overlay panel. If Lily ever documents a spreadsheet, it is never called `sheet`.
- **A drawn surface without an equivalent.** svelte-draw's shapes cannot be reached without a pointer. Lily does not copy
  that, and writes the rule down (item 6).

## The eight items

### 1. Numbers typed in the reader's language (high)

The number editor turns the draft into a value with `Number(draft)` (`data-grid-editing.ts`). In German, French,
Spanish and most locales, "1,5" means one and a half, but `Number("1,5")` is `NaN`. A consumer can pass `parse`, but the
default favours one region, which [internationalization.md](../../../AGENTS/internationalization.md) calls a defect.

- **Deliverable:** with the grid's `locale` set, the number editor reads the decimal and group symbols from
  `Intl.NumberFormat(locale).formatToParts`. It accepts the locale's decimal symbol and also `.`, and drops group
  symbols, including the narrow no-break space. Without a `locale` it keeps today's behaviour, and the docs say to pass
  one. Every port gets the same pure function.
- **Check:** unit tests for `de` "1,5" → 1.5, `fr` "1 234,5" → 1234.5, `en` "1,234.5" → 1234.5, `hi` "1,23,456.7"; a
  component test per port; `bin/check-port-parity` clean.

### 2. Undo never overwrites a later change (high)

An undo reports the earlier value through `onCellEdit` whatever the cell holds now. Suppose the consumer's data changed
since the edit: a server push, another person, or the consumer's own code. An undo would then silently put back a value
over a newer one. svelte-sheet's diffs carry a source, so undo "takes back only what this user did".

- **Deliverable:** `undoEdit` and `redoEdit` take the current value. When it is not the value the record left, the step
  is dropped, not applied, and `labels.undoSkipped` is announced if the consumer gave it. No default text. The rule is
  written in the data-grid spec.
- **Check:** a pure test (edit, the row changes from outside, undo does nothing); a component test per port.

### 3. Type to start editing, with input methods (medium)

In a spreadsheet, typing a letter on a cell starts editing with that letter, and composed or dictated text does the
same. Lily's grid uses letters for type-ahead and opens an editor only on F2, Enter or a double click.

- **Deliverable:** an opt-in `editOnType` for editable columns. A printable key, outside a Ctrl, Alt or Meta shortcut,
  opens the editor with that key as the draft. `compositionstart` opens the editor and lets the composition land in it.
  Type-ahead is off for those columns, which is stated in the docs.
- **Check:** a Playwright test in the SvelteKit app types a letter, and inserts text through an input-method event, on an
  editable cell; the value arrives once, not twice.

### 4. Kept state compared with fresh state (medium)

svelte-sheet's strongest test takes thousands of random steps and, after each one, compares the state it keeps up to
date with state built fresh from the same data. Lily's grid keeps derived state too: sort keys, the search index, the
selection, the page and the roving tab stop. It is invalidated by hand, which is exactly where such a test finds bugs.

- **Deliverable:** a seeded model test for the Svelte `data-grid` view state. It takes random sorts, filters, pages,
  selections, hidden columns, edits, undo and redo, and `rows` replaced by reordered or shortened data. After each step it
  checks that the derived state equals what a fresh grid computes. Then it is ported as a pure test where the logic is
  shared.
- **Check:** the test fails when one invalidation, such as the search index on a `rows` change, is removed.

### 5. Stored state that survives a change of shape (medium)

svelte-draw stores a version with each document, leaves bad records out on load and has a `migrate` step. Lily's
`storageKey` keeps column widths, hidden columns and the sort. The spec does not say what happens when a stored column
no longer exists, a width is not a number, or the value is not JSON.

- **Deliverable:** first, check what each port does today. Then specify a version in the stored value, drop unknown
  columns and invalid entries, ignore an unreadable value without an error, and add an upgrade hook for a future shape.
- **Check:** tests per port with a removed column, a bad width, broken JSON and an old version.

### 6. A drawn surface is never the only way (medium)

svelte-draw states that its shapes are not reachable without a pointer. Lily already avoids this case by case. The
`signature-pad` has a typed name, the `body-map` has a checkbox per region, and each chart has a data table beside its
graphic. But the rule is not written in one place.

- **Deliverable:** a rule in [spec/accessibility](../../accessibility/index.md): any component or recipe whose content is
  drawn (canvas, SVG or a consumer's picture) pairs it with an operable or readable equivalent, and names it. Add a table
  of the drawn components and their equivalents, with any gap as its own task.
- **Check:** the table covers every drawn component in `components.tsv`. A test fails on a new `*-chart`, `*-pad` or
  `*-map` slug that is not in the table.

### 7. A choice follows the person to the next tab (low; needs a decision)

svelte-draw keeps every open tab in step. Lily's pickers (theme, locale, text size, motion and others) save a choice in
a cookie or `localStorage`, but another open tab keeps the old theme until it reloads.

- **Deliverable, if accepted:** each picker listens to the `storage` event for its own key and applies the new value, in
  every catalog. It never writes back, so two tabs cannot loop.
- **Check:** a Playwright test with two pages of one context: a theme picked in one shows in the other.

### 8. Say when a data grid is not a spreadsheet (low)

People looking for a spreadsheet will find Lily's `data-grid`. It edits one cell at a time on records the consumer owns.
It has no ranges, no formulas evaluated across cells and no inserted rows.

- **Deliverable:** a "When not to use" line in the data-grid docs: for a spreadsheet, use a spreadsheet library. Name
  none as endorsed.
- **Check:** the docs line, in the helper README of every port.

## Notes for later

- svelte-sheet keeps a row's identity apart from its position, so a row inserted at the top rewrites no cell and two
  people inserting at once both keep their rows. This agrees with the [ZoBlocks lesson](../zoblocks/index.md) that focus
  follows the record, not the row number. Lily's `rowId` is the same idea.
- svelte-sheet's "pins" are flags an app puts on cells for comments or findings, anchored by cell id. If Lily's grid ever
  shows annotations, anchor them by `rowId` and column id, never by index.
- Both libraries' `FEATURES.md` form (Yes, Partly, No against a named reference, then "how it was checked") is a good
  model for a helper's `COMPARE.md`.

---

Lily™ and Lily Design System™ are trademarks.
