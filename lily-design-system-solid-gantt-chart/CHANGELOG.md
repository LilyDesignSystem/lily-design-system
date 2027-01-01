# Changelog — @lilydesignsystem/solid-gantt-chart

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.3.2 — 2026-12-29

- The code is unchanged from 0.3.1. Released straight to npm `latest`.

## 0.3.1 — 2026-12-29

- Alt+Arrow and Alt+Shift+Arrow leave the task unchanged when the edge being moved falls outside the chart. Previously a rightward move could jump to the first column.

## 0.3.0 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).
- **Added:** a date or progress change that can fail. `onTaskChange` may return a promise; the task is `aria-busy` and the edit region stays open until it settles, and a rejection keeps the drafts and says so (`labels.savingEdit`, `labels.saveFailed`; tasks.md P89-T1j). No new label is needed.
- **Changed:** an `onTaskChange` that is already `async` is now waited for, and announced with `labels.dateAnnouncement` only once it resolves.

## 0.2.0 — 2026-12-27

- **Added:** a save that can fail. `onFieldEdit` may return a promise; the field is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and says so (`labels.savingEdit`, `labels.saveFailed`; tasks.md P89-T1b).
- **Changed:** a callback that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Fixed:** a typed field kept its old text, and its old editing state, when `tasks` changed.
- **Fixed:** an accepted field edit is announced as it is shown, not as it is stored: `labels.editAnnouncement` gets the option's label ("Bo", not its id "b") and a value with its own format (tasks.md P89-T1d).
- **Fixed:** a click on another field or button while a field is being edited was lost: saving on the press moved or redrew the control before the button was released. The edit is saved when the click arrives, just before the control acts (tasks.md P89-T1c).
- **Fixed:** a new `range` or new `fields` no longer drop keyboard focus from a day's cell or a field's button, as long as that day or field is still shown (tasks.md P89-T1i).

## 0.1.3 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.1.2 — 2026-12-24

- **Fixed:** `criticalPath` throws a `RangeError` for a `lag` that is not a whole number; `"2"` gave a finish in the year 7571 and `NaN` was ignored (tasks.md P99-T10).
- **Fixed:** undo and redo overwrote a field someone else had changed since the edit, wrote to one that could no longer be edited, and reported an edit for a task that was gone. Such a step is now dropped, and `labels.undoSkipped` announced when given (tasks.md P98-T5).

## 0.1.1 — 2026-12-10

- Changed: the chart's date arithmetic, columns, hierarchy, search and filter, column flags, zoom, bar moves and windowing moved into `gantt-chart-layout.ts`, a tested pure module shared with the other catalogs (tasks.md P12-T11); no change in behaviour, and the exported helpers keep their names.
- Fixed: a year below 100 was read as 19xx by the chart's date arithmetic, or refused as a closure date (tasks.md P65-T22). Arithmetic borrowed from `date-time-picker` is fixed when its next release is used.
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- Fixed: `criticalPath()` read an impossible date as another day (30 February finished on 2 March) and a year below 100 as 19xx. Such a date is now unscheduled, with no date put in its place, and early years are kept (tasks.md P65-T9).
- Fixed: `criticalPath()` dropped a task's dependency on itself, so it was scheduled as critical; it is now reported in `cycle`, with whatever follows it (tasks.md P65-T8).
- Fixed: `criticalPath()` with `lagUnit: "working-days"` and all seven days in `weekends` never returned; it now throws a `RangeError`.
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).

## 0.1.0 — 2026-11-18

- First release. The Solid port of the Svelte helper. Solid Gantt chart: composes the headless GanttTable family plus two composed date-time-picker instances for keyboard-accessible task editing. Headless, SSR-safe, no CSS.

---

Lily™ and Lily Design System™ are trademarks.
