# Changelog — calendarView (Nunjucks)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.8.3 — 2026-12-29

- The code is unchanged from 0.8.2. Released straight to npm `latest`.

## 0.8.2 — 2026-12-29

- Event placement now expands long events only over the displayed days. Invalid dates no longer stall event or agenda rendering. Exports skip invalid spans and preserve the original dates of overlapping events.

## 0.8.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.8.0 — 2026-12-27

- **Added:** a save that can fail. `onFieldEdit` may return a promise; the field is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and says so (`labels.savingEdit`, `labels.saveFailed`; tasks.md P89-T1b).
- **Changed:** a callback that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Fixed:** in Chromium, `setEvents` while someone was typing threw an error part-way through the redraw. The editor keeps its draft and its focus (P89-T1b).
- **Fixed:** after an edit, a select field was announced by its option's id instead of its label (P89-T1b).
- **Fixed:** a click on another field or button while a field is being edited was lost: saving on the press moved or redrew the control before the button was released. The edit is saved when the click arrives, just before the control acts (tasks.md P89-T1c).

## 0.7.5 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.7.4 — 2026-12-24

- **Fixed:** undo and redo overwrote a field that `setEvents` had changed since the edit. The step is now dropped, and `labels.fieldUndoSkipped` announced when given (tasks.md P98-T5).

## 0.7.3 — 2026-12-10

- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).
- **Fixed:** a redraw sent focus from the day to the page, so after a mouse press, or when the events changed, the arrow keys did nothing. The day keeps focus (tasks.md P97-T14).
- **Fixed:** the weekday header cells carry `data-weekend` like the day cells, as in the other catalogs.
- **Added:** `selectionMode="range"`: a date range in two presses, by touch, mouse or keyboard, with no Shift, in either order, previewed between (`data-range-preview`). `labels.rangeStartAnnouncement(date)` says the first end is chosen; Escape drops it. `isRangeAllowed(start, end)` refuses a range in every way of making one, and `labels.rangeRefused(start, end)` says so (tasks.md P97-T3).
- **Fixed:** `weekendDays` takes 7 for Sunday, as `Intl`'s week information and ISO 8601 number it; `[6, 7]` had marked Saturday only (P97-T4).
- **Fixed:** `aria-selected` follows the choice, not the keyboard cursor. A screen reader was told the cursor's day was chosen, and in `"multiple"` mode none of the chosen days; the themes filled the cursor's day to match. Now the picked day, days or range is selected and filled, the cursor has only the tab stop and the focus ring, and a grid where several days can be chosen is `aria-multiselectable`. CSS that used `[aria-selected]` to find the cursor should use `[tabindex="0"]` (tasks.md P97-T8).

## 0.7.2 — 2026-11-06

- Depends on `nunjucks-headless` ^0.8.0.

## 0.7.1 — 2026-11-05

- Depends on `nunjucks-headless` ^0.7.0.

## 0.7.0 — 2026-10-18

- `labels.periodTitle` receives a fourth argument, `anchorDate`, so a month or agenda title can name its month without the consumer tracking the date. Existing three-argument functions keep working. Ported from the Svelte package.
- Works with the label packs: `nunjucksLabelsFor()` (see `shared/label-packs/index.md`) gives the macro `labels` and the client option `labels`.

## 0.6.0 — 2026-10-17

- Added search: `labels.search` renders a field that keeps the events by title and field text; every typed word must appear (any order), ignoring case and diacritics; matches are marked with `<mark class="mark calendar-view-match">`; `labels.searchAnnouncement` announces the count; Escape clears.
- Added right-to-left arrow keys (`isRtl`, `logicalKey`; Alt+Arrow event moves follow the arrow).
- Added copy to the clipboard: `labels.copy` renders a button that puts the export (header row first, tab-separated) on the clipboard; `labels.copyAnnouncement`, `labels.copyFailed`, the client option `onCopy({ text, rowCount })` (return `false` to take over) and the `copy` event.
- Added field `validate` (the editor stays open with `aria-invalid`; `labels.editRefused` announces the reason) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) reported through `onFieldEdit` and the `fieldedit` event; `labels.fieldUndoAnnouncement` / `fieldRedoAnnouncement`.
- Added `eventCompare(a, b)`, which orders a day's events (stable).
- Not yet ported from the Svelte package: the headless `SearchInput` / `Mark` composition (the client builds the same markup by hand), filter, `agendaBelow` / `agendaDate`, range labels as text.
- The pure modules come from `shared/` (`bin/sync-shared-modules`).

## 0.5.0 — 2026-10-16

This release is at the version of the Svelte package it ports (0.5.0).

- Added typed event fields (`eventFields`, `event.values`) shown after each event's title in the agenda, with `fieldText` handed to the `renderDay` option; uses the data grid's cell types.
- Added inline field editing in the agenda (`onFieldEdit`): typed editors, Enter / Escape / Tab, IME-safe, refused when invalid for the type, announced.
- Added export to CSV, TSV and Excel (`labels.exportCsv` etc., `labels.exportHeaders`, `exportScope`, `exportFilename`, `onExport`); dates are real dates in Excel.

## 0.3.0 — 2026-10-16

- Added an agenda (list) view, ported from the Svelte 0.4.0: `view="agenda"` lists the days of the shown month that have events as an ordered list (each day a `<time datetime>` heading, then its events as buttons; client option `renderAgendaDay` for your own); macro `agendaEmptyDays` lists every day; `labels.agendaView` gates the switcher button and client `labels.agendaEmpty` the empty-month message. `previous` / `next` step by month and `onNavigate` reports the month's range.

## 0.2.0 — 2026-10-14

- Added `showWeekNumbers`, `ranges` (marked ranges) and range selection (`selectedRange`, `onRangeSelect`: Shift+arrows extend, Enter confirms, Shift+click picks, Escape clears), ported from the Svelte 0.3.0.
- Added the one-day `day` view, `maxEvents` (`visibleEvents`, `hiddenCount`), event drag-and-drop and Alt+arrow keys (`onEventMove`, `eventProps`), period title, `hideOutsideDays`, `weekendDays` and multiple selection, ported from the Svelte 0.3.0.

## 0.1.0 — 2026-10-14

Initial release: a port of `@lilydesignsystem/svelte-calendar` 0.2.0 to a
Nunjucks macro plus a client script. The macro renders the toolbar, an
empty `calendar-table` grid and the status region; `calendar-view.client.js`
builds the weekday header and day cells (week, four-week and padded month),
navigation, the APG grid keyboard model, a picked day, disabled days, the
`t` shortcut and events per day. Function-valued props are client init
options (`events`, `isDisabled`, `onNavigate`, `onDayClick`, `onEventClick`,
`renderDay`, and the function-valued labels).
