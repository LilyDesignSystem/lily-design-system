# Lessons from EliteGrid

## Summary

A review on 2026-12-26 of [EliteGrid](https://elitegrid.dev/#features) 0.3.0 (published 2026-12-20), a styled data grid
with one engine and five adapters: React, Vue, Svelte 5, Angular and plain JavaScript. Read: the home page, 16 of the
manual's 22 chapters, the npm registry entries, the `LICENSE` and `README` of `@elitegrid/svelte`, and the
[benchmarks repository](https://github.com/elitegrid/benchmarks).

**It is free to use, but it is not open source.** The home page calls it "a free, open TypeScript data grid library".
The package's licence is proprietary. It forbids changing the software, reverse engineering it, and using it "to develop,
or as a part of, any product that competes with the Software". The repository named in its npm entry is not public. So
this review uses published documentation only: nothing was installed or run, and its code was not read. Do not install
it to compare it with `data-grid`, and take no code from it.

**Its claims are its own.** WCAG 2.1 AA, "100% keyboard" and "full ARIA Grid Pattern" are stated with no conformance
report or screen-reader record that this review found. The home page says 100,000 rows sort in about 35 ms; its published
report, for 0.2.0, has a median of 41.3 ms. It is a young project: version 0.1.0 came out in July 2026, 333 downloads of the React
package in the last month.

The useful part is its manual, which says what happens in the awkward cases: what a hidden column, a half-restored view, a
failed fetch or a filtered selection does. Asking the same questions of Lily's `data-grid` found **two defects and one
gap**, each reproduced in the Svelte grid with a throwaway test on 2026-12-26 (items 1 to 3).

Items 1 to 10 were built on 2026-12-26 in the `data-grid` packages and are not released yet; what follows describes the grid as it was
reviewed. The items added to other plans are not built. The tasks, with what was done, are in
[tasks.md](../../../tasks.md#phase-100--lessons-from-elitegrid-2026-12-26).

## Where Lily already stands

| EliteGrid                                            | Lily `data-grid`                                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Sort, several sort keys, search, pages, selection    | Yes                                                                                 |
| Resize, reorder, pin and hide columns                | Yes, with keyboard moves announced                                                  |
| Rows virtualized                                     | Yes, by choice (`virtualize`)                                                       |
| Cell editors, validation                             | Yes, with undo and redo, which its manual does not mention; no async validation yet |
| CSV export                                           | CSV, TSV and Excel; its Excel export is "later"                                     |
| Accents garbled when Excel opens the CSV             | Not a problem here: the file starts with a byte-order mark                          |
| Words: English unless overridden                     | No default words; 64 label packs, and a development warning for each missing label  |
| Filtering returns to page 1                          | Yes (checked)                                                                       |
| A failed load is not shown as "no rows"              | Yes (`failed`)                                                                      |
| Saved view: columns, sort, filters, pages, selection | Column widths, order and visibility, and sort; never rows or selection, on purpose  |
| Value-list filter, with counts                       | Not yet (P88-T4)                                                                    |
| Loading more rows as the reader scrolls              | Not yet (P88-T1)                                                                    |
| Grouping, totals per group, detail rows              | A non-goal, with the reason to be recorded (P88-T7)                                 |
| Columns virtualized, column menu, right-click menu   | No; declined below                                                                  |

## Advice

### Fix first

1. **A saved view can hide a column for good (P100-T1).** EliteGrid warns a developer who offers "Hide column" with no
   way to show it again. Lily has that hole through `storageKey`: `readViewState` drops an entry for a column that has
   gone, but not one for a column that may no longer be hidden. Reproduced: a view saved while "Allergy" was `hidable`,
   opened after a release that made it permanent, shows no Allergy column and no control to bring it back. From the
   code, the same happens when `messages.columnVisibility` is left out. In a clinical list that is a safety problem.
2. **"Selected" means two things (P100-T2).** Selection survives a filter, which is right. But with
   `exportScope="selected"` the export takes only the selected rows the filter still shows. Reproduced: three rows
   selected, one copied. EliteGrid tells developers to count from the selection, never from the ticks on screen. Lily's
   select-all also covers every page (12 rows selected with 2 on screen); the count is announced, but the checkbox's name
   cannot carry it.
3. **Rows ordered by a column nobody can see (P100-T3).** Hide the column the rows are sorted by and the order stays,
   while every header left says "not sorted". Reproduced. This is a gap, not a wrong order: the grid should say it.

### Adopt

4. **Live rows that do not move under the reader (P100-T4).** Lily's [healthcare guide](../../../docs/patterns/healthcare/index.md)
   says that refreshing never reorders rows under the user's focus or pointer. `data-grid` cannot do that: new `rows` are
   sorted at once. Focus follows its record, but the row under the pointer changes. Add a way to hold the order: values
   change in place, and new or moved rows wait until the person asks.
5. **Changes applied in one step, with a report (P100-T5).** EliteGrid's `applyTransaction` adds, updates and removes rows
   together and returns what it skipped and why (unknown id, duplicate id, no id). A feed whose ids have drifted is
   noticed. In Lily the consumer owns `rows`, so this is a pure function that returns new rows and the report, not a method
   on the grid.
6. **A restored view says what it left out (P100-T6).** EliteGrid's restore returns what it applied and what it skipped,
   each with a reason. Lily drops invalid parts in silence. Give the consumer the same report.
7. **Benchmarks that can catch themselves out (P100-T7).** EliteGrid's harness checks that rows were really drawn and that
   a virtualized grid draws fewer than the data holds, marks a figure whose five runs differ by more than twice as not to be
   quoted, and refuses to call a difference below a stated noise floor a win. Lily's scroll benchmark waits for the grid
   and then times frames: a grid that drew nothing would score very well.
8. **Know what the grid costs a page (P100-T8).** EliteGrid publishes 95.6 kB gzipped with every module and 69.3 kB with
   none. Lily measures the import size of each headless component but not of `data-grid`; `package-sizes.tsv` is the size of
   the download, a different figure. Measure it: P88 left the question of splitting the grid open until there is a number.
9. **A "symptom, cause, fix" table (P100-T9).** Nine chapters of its manual have one, and its accessibility chapter has
   a manual checklist for custom cells: no mouse, screen reader, 200% zoom, not colour alone. Both suit Lily's grid docs.
10. **Row details as a disclosure, in a plain table (P100-T10).** A row that opens a panel beneath it need not wait for a
    treegrid. In a `<table>` it is a button with `aria-expanded` and one more row. A recipe first; nothing in the grid.

### Added to tasks already planned

- **Value lists (P88-T4).** Count each value among the rows that pass every _other_ filter, so unticking a value does not
  remove it from the list. A listed value with no rows shows 0 and stays. The caller may supply the list, which server data
  needs. The value listed is the text the cell shows.
- **Server mode (P88-T1).** A new sort, filter or search discards the rows loaded so far, because the old order no longer
  holds. A failed request for _more_ rows keeps those already on screen and offers a retry; `failed`, which replaces every
  row, is for the first load. EliteGrid has no mode that leaves ordering to the server, and its manual warns of pages that
  are each in order and wrong together: P88-T1 is worth more than what it ships.
- **A save that can fail (P89-T1).** `validate` should be able to return a promise too, with the editor open meanwhile.
- **Grouping, if it is ever built (P88-T7).** A group heading is blank in a column with no total, never the first row's
  value. Totals are computed from the rows, never from the subtotals: an average of averages is wrong. The grouped column is
  always in the export, and an export does not depend on which groups are open. Dates need a period to group by.
- **Moving rows (P89, later).** A drop is placed next to the row it landed on, not at a screen position, so it works in a
  filtered list. While a sort is on, the control is disabled and says why.

### Decline

- **A module for each feature.** Declined for TanStack too. The part worth keeping is the reason EliteGrid gives for making
  keyboard and screen-reader support impossible to leave out: if it were optional, almost nobody would opt in. In Lily they
  are not optional either.
- **English for any string left untranslated.** Lily ships no default words.
- **Announcing every cell that takes focus.** On by default there, and its own manual says some users find it too verbose.
  The screen reader already reads the cell.
- **Green for a rise and red for a fall.** Its cell flash carries the direction by colour alone (WCAG 1.4.1). A consumer
  can already mark a changed cell with `cellAttrs` and say the change in words.
- **Virtualized columns.** They would add exact `aria-colcount` and `aria-colindex` bookkeeping for grids of 80 columns.
  No adopter has asked.
- **A column menu and a right-click menu.** Every action needs another path anyway, and Lily's controls are that path.
- **Loading on scroll.** It puts what follows the grid out of reach. Prefer pages or a "load more" button (P88-T1).
- **Fitting a column to its content on a double click.** The grid measures nothing, and a table with no set widths already
  sizes its columns to their content.
- **A strip of row numbers.** `aria-rowindex` gives the position; a visible number can be a column.
- **A reason for a failed copy.** `messages.copyFailed` says it, the button is disabled with no rows, and the fallback works
  without the Clipboard API.

## Sources

Read 2026-12-26. Nothing was installed or run.

- https://elitegrid.dev/, https://elitegrid.dev/llms.txt and the manual at https://elitegrid.dev/docs: columns, filtering,
  pagination, selection, editing, formatting, appearance, export, accessibility, performance, modules, grouping, row
  features, menus and clipboard, live data, localization and state
- https://www.npmjs.com/package/@elitegrid/svelte: registry entry, `LICENSE` and `README`
- https://github.com/elitegrid/benchmarks: `README.md` and `results/REPORT.md` (generated 2026-10-20)

---

Lily™ and Lily Design System™ are trademarks.
