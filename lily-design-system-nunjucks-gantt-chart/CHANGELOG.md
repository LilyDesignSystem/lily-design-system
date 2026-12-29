# Changelog — GanttChart (Nunjucks)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.10.2 — 2026-12-29

- The code is unchanged from 0.10.1. Released straight to npm `latest`.

## 0.10.1 — 2026-12-29

- Alt+Arrow and Alt+Shift+Arrow leave the task unchanged when the edge being moved falls outside the chart. Previously a rightward move could jump to the first column.

## 0.10.0 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).
- **Added:** a date or progress change that can fail. `onTaskChange` may return a promise; the row is `aria-busy` with its old dates until it settles, the edit region stays open, and a rejection keeps the drafts and says so (`labels.savingEdit`, `labels.saveFailed`; tasks.md P89-T1j). No new label is needed.
- **Changed:** an `onTaskChange` that is already `async` is now waited for, and announced with `labels.dateAnnouncement` only once it resolves. The edit region closes after the change, not before it.
- **Fixed:** reopening a task's edit region showed the dates the page was rendered with, so Save could undo an earlier edit, drag or key. It shows the task's current dates.
- **Fixed:** moving a task with Alt+Arrow lost the keyboard cursor, because the row's cells are drawn again. Focus goes to the new cell in the same place.

## 0.9.0 — 2026-12-27

- **Added:** a save that can fail. `onFieldEdit` may return a promise; the field is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and says so (`labels.savingEdit`, `labels.saveFailed`; tasks.md P89-T1b).
- **Changed:** a callback that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Fixed:** after an edit, a select field showed and announced its option's id instead of its label, and a formatted number or date lost its format (P89-T1b).
- **Fixed:** a click on another field or button while a field is being edited was lost: saving on the press moved or redrew the control before the button was released. The edit is saved when the click arrives, just before the control acts (tasks.md P89-T1c).

## 0.8.5 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.8.4 — 2026-12-24

- **Fixed:** `criticalPath` throws a `RangeError` for a `lag` that is not a whole number; `"2"` gave a finish in the year 7571 and `NaN` was ignored (tasks.md P99-T10).

## 0.8.3 — 2026-12-10

- Changed: the chart's date arithmetic, columns, hierarchy, search and filter, column flags, zoom, bar moves and windowing moved into `gantt-chart-layout.ts`, a tested pure module shared with the other catalogs (tasks.md P12-T11); no change in behaviour, and the exported helpers keep their names.
- Fixed: a year below 100 was read as 19xx by the chart's date arithmetic, or refused as a closure date (tasks.md P65-T22). Arithmetic borrowed from `date-time-picker` is fixed when its next release is used.
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- Fixed: `criticalPath()` read an impossible date as another day (30 February finished on 2 March) and a year below 100 as 19xx. Such a date is now unscheduled, with no date put in its place, and early years are kept (tasks.md P65-T9).
- Fixed: `criticalPath()` dropped a task's dependency on itself, so it was scheduled as critical; it is now reported in `cycle`, with whatever follows it (tasks.md P65-T8).
- Fixed: `criticalPath()` with `lagUnit: "working-days"` and all seven days in `weekends` never returned; it now throws a `RangeError`.
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).

## 0.8.2 — 2026-11-06

- Depends on `nunjucks-headless` ^0.8.0.

## 0.8.1 — 2026-11-05

- Depends on `nunjucks-headless` ^0.7.0.

## 0.8.0 — 2026-10-18

- Added `criticalPath()` and `applyCriticalPath()` (all four dependency kinds, lags and leads in calendar or working days), exported from the package and copied from `shared/critical-path.ts`. Ported from the Svelte package.
- Works with the label packs: `nunjucksLabelsFor()` gives the macro `labels` and the client option `labels`. `labels.dependencyDetail` may be an object of templates keyed by dependency type (`e2s`, `s2s`, `e2e`, `s2e`).
- Added `labels.criticalLabel`: visible text (`.gantt-chart-critical-label`) beside the label of a critical task.

## 0.7.0 — 2026-10-17

- Added search: `labels.search` renders a field that keeps the tasks by label and field text; every typed word must appear (any order), ignoring case and diacritics; matches are marked with `<mark class="mark gantt-chart-match">`; `labels.searchAnnouncement` announces the count; Escape clears.
- Added PageUp / PageDown, type-ahead on task labels, and right-to-left arrow keys (`isRtl`, `logicalKey`; `gridMove` from `shared/`).
- Added copy to the clipboard: `labels.copy` renders a button that puts the export (header row first, tab-separated) on the clipboard; `labels.copyAnnouncement`, `labels.copyFailed`, the client option `onCopy({ text, rowCount })` (return `false` to take over) and the `copy` event.
- Added field `validate` (the editor stays open with `aria-invalid`; `labels.editRefused` announces the reason) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) reported through `onFieldEdit` and the `fieldedit` event; `labels.fieldUndoAnnouncement` / `fieldRedoAnnouncement`.
- The task label is now wrapped in `<span class="gantt-chart-task-label" data-lily-gantt-chart-task-label-text>` (search marks inside it).
- Not yet ported from the Svelte package: the headless `SearchInput` / `Mark` composition (the client builds the same markup by hand), filter, sort, unavailable days.
- The pure modules come from `shared/` (`bin/sync-shared-modules`).

## 0.6.0 — 2026-10-17

- Added weekend shading: `weekends` (weekdays, 0 = Sunday … 6 = Saturday; never defaulted) marks day columns `data-weekend` on the header and every cell. The 57 reference themes tint them.
- Added dependency arrows: `dependencyArrows` draws an `aria-hidden` SVG arrow per dependency by its type (`e2s`, `s2s`, `s2e`, `e2e`), measured from the rendered cells; the text description remains.
- Exports `dependencyPath` and `weekdayOfEpochDay` (pure, tested).

## 0.5.0 — 2026-10-16

- Added typed task fields (`fields`, `task.values`, `locale`) as columns between the task name and the timeline, using the data grid's cell types.
- Added inline field editing (the macro's `editableFields`; the client option `onFieldEdit` reports each edit): click a value, F2, Tab to the next field; typed editors, IME-safe, refused when invalid for the type, announced.
- Added export to CSV, TSV and Excel (`labels.exportCsv` etc., `labels.exportHeaders`, `exportScope`, `exportFilename`, `onExport`); dates are real dates in Excel.
- Added `virtualize` (windowed rows with spacers, `aria-rowcount` / `aria-rowindex`).

## 0.4.0 — 2026-10-16

- Added unscheduled tasks, ported from the Svelte 0.4.0: a task with no `start` / `end` renders its row with no bar (`data-unscheduled`); Enter opens the edit region with empty dates and Save stays disabled until both are set, which schedules it through `onTaskChange`. An unscheduled child does not shape its parent's span; drag and Alt+Arrow do nothing for it.
- Added macro `collapsedTaskIds` (the client collapses those parents at init; `onCollapsedTaskIdsChange(ids)`, a `collapsechange` event and `collapsedTaskIds()` report changes) and plain-string `labels.expandAll` / `labels.collapseAll` buttons that expand or collapse every parent task.

## 0.3.0 — 2026-10-14

- Added a progress field in the edit region, baselines and typed dependencies, ported from the Svelte 0.3.0.
- Added a zoom control, drag-resize handles, task selection, Alt+Arrow shift and resize, and `taskAttrs`, ported from the Svelte 0.3.0.

## 0.2.0 — 2026-10-14

- Added `readonly`, `markers`, `isNonWorking`, and task `type`, `critical` and `slack` data hooks, ported from the Svelte 0.2.0.

## Unreleased — 2026-10-11

- **Added:** count labels may be plural forms, as a label pack gives them, chosen with `labels.pluralCategories` (tasks.md P87-T13). The 2026-12-18 label packs need this version.
  Fixed: row depth is `data-depth`, not an inline style; orphaned `parentId`s render as top-level rows and cycles no longer
  hang; the edit region takes focus on open and returns it to the grid on Save/Cancel/Escape; a range entered end-first is
  saved start-first and Save is disabled while a date is empty; collapse and edit controls do not render unnamed. Parent ranges are re-derived when a child changes on the client. Added `labels.taskColumnHeader`. See the repository CHANGELOG (2026-10-11) and `spec/index.md` §8.

## 0.1.0 — 2026-09-22

Initial release. Ports `@lilydesignsystem/svelte-gantt-chart`
(proposed 2026-09-21) to this catalog's macro + client.js
architecture: a keyboard-and-pointer-accessible Gantt chart with row
hierarchy, milestones, percent-complete, finish-to-start dependency
data, a today marker, and a keyboard-accessible edit region composing
`@lilydesignsystem/nunjucks-date-time-picker` twice per session — the
first helper-to-helper macro composition in this catalog. Composes
`@lilydesignsystem/nunjucks-headless`'s gantt-table macro family
unmodified. The time-axis columns and every grid-body cell are built
by `gantt-chart.client.js` rather than the macro, since generating
them needs real civil-date arithmetic Nunjucks cannot do — see
spec/index.md §3. No other framework catalog's port is affected by
this release.
