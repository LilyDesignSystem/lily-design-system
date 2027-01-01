# Changelog — CalendarView (Vue)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.8.3 — 2026-12-29

- The code is unchanged from 0.8.2. Released straight to npm `latest`.

## 0.8.2 — 2026-12-29

- Event placement now expands long events only over the displayed days. Invalid dates no longer stall event or agenda rendering. Exports skip invalid spans and preserve the original dates of overlapping events.

## 0.8.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.8.0 — 2026-12-27

- **Added:** a save that can fail. The `fieldEditHandler` prop is called after `field-edit` and may return a promise; the field is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and says so (`labels.savingEdit`, `labels.saveFailed`; tasks.md P89-T1b).
- **Fixed:** in Chromium, Tab from a field editor saved the edit but closed the next field and lost keyboard focus. The next field also starts from its value after the save, not before it.
- **Fixed:** an accepted field edit is announced as it is shown, not as it is stored: `labels.editAnnouncement` gets the option's label ("Bo", not its id "b") and a value with its own format (tasks.md P89-T1d).
- **Fixed:** a click on another field or button while a field is being edited was lost: saving on the press moved or redrew the control before the button was released. The edit is saved when the click arrives, just before the control acts (tasks.md P89-T1c).

## 0.7.5 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.7.4 — 2026-12-24

- **Fixed:** undo and redo overwrote a field someone else had changed since the edit, wrote to one that could no longer be edited, and reported an edit for a event that was gone. Such a step is now dropped, and `labels.undoSkipped` announced when given (tasks.md P98-T5).

## 0.7.3 — 2026-12-10

- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- **Fixed:** with no `day` slot, the week, four-week and month grids drew no events while the agenda listed them (tasks.md
  P51-T7). Each event is now a `calendar-view-event` button in its day that opens it (`onEventClick`), as in the Angular, HTML,
  Nunjucks, Blazor and Alpine calendars.
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).
- **Added:** `selectionMode="range"`: a date range in two presses, by touch, mouse or keyboard, with no Shift, in either order, previewed between (`data-range-preview`). `labels.rangeStartAnnouncement(date)` says the first end is chosen; Escape drops it. `isRangeAllowed(start, end)` refuses a range in every way of making one, and `labels.rangeRefused(start, end)` says so (tasks.md P97-T3).
- **Fixed:** `weekendDays` takes 7 for Sunday, as `Intl`'s week information and ISO 8601 number it; `[6, 7]` had marked Saturday only (P97-T4).
- **Fixed:** `aria-selected` follows the choice, not the keyboard cursor. A screen reader was told the cursor's day was chosen, and in `"multiple"` mode none of the chosen days; the themes filled the cursor's day to match. Now the picked day, days or range is selected and filled, the cursor has only the tab stop and the focus ring, and a grid where several days can be chosen is `aria-multiselectable`. CSS that used `[aria-selected]` to find the cursor should use `[tabindex="0"]` (tasks.md P97-T8).

## 0.7.2 — 2026-11-06

- Depends on `vue-headless` ^0.8.0.

## 0.7.1 — 2026-11-05

- Depends on `vue-headless` ^0.7.0.

## 0.7.0 — 2026-10-18

- `labels.periodTitle` receives a fourth argument, `anchorDate`, so a month or agenda title can name its month without the consumer tracking the date. Existing three-argument functions keep working. Ported from the Svelte package.

## 0.6.0 — 2026-10-17

- Now composed from the headless layer: the search field is the headless `SearchInput` and a match is the headless `Mark` (the `search-input` / `mark` base classes join the existing `*-search` / `*-match` hooks, so the 57 themes style them too).
- Added `agendaBelow` (agenda on a narrow screen), `agendaDate` (hide the agenda date), right-to-left arrow keys (`isRtl`, `logicalKey`); the themes' today marker is a `currentColor` ring with a bold number, and the table fits a phone.
- Marked `ranges` labels are now real text and the cell's description; weekday headers carry `data-weekend`; the themes shade weekends and ranges.
- Added field `validate` (with `aria-invalid` and `labels.editRefused`) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through the `field-edit` event.
- Added copy to the clipboard (`labels.copy`, `copyAnnouncement`, `copyFailed`, `copyHandler`; `toClipboardText`, `copyToClipboard`).
- Added `filter` and `eventCompare`.
- Period changes are announced however they happen (including a consumer setting `anchorDate` or `view`), through one effect; the first render stays silent.
- `minDate` / `maxDate` now bound navigation: Previous / Next go `aria-disabled` at the limit (focus kept), Today is inert when out of range, keyboard moves are clamped, and `labels.rangeLimit(limit, date)` announces the stop.

- Search: every word must appear (any order), ignoring case and diacritics; typed field text is searched; matches are highlighted with `<mark>` (not in the data grid's cells); `labels.searchAnnouncement(matches, total)`; Escape clears. The Gantt chart and calendar gain search (new).
- Ported from the Svelte 0.6.0; the pure modules come from `shared/` (`bin/sync-shared-modules`).

## 0.5.0 — 2026-10-16

- Added typed event fields (`eventFields`, `event.values`) shown after each event's title in the agenda, with `fieldText` handed to the `day` slot; uses the data grid's cell types.
- Added inline field editing in the agenda (`field-edit`): typed editors, Enter / Escape / Tab, IME-safe, refused when invalid for the type, announced.
- Added export to CSV, TSV and Excel (`labels.exportCsv` etc., `labels.exportHeaders`, `exportScope`, `exportFilename`, `exportHandler` / `export-file`); dates are real dates in Excel.
- Ranges, the selected-date set and event lookups are computed once per change instead of per cell.

## 0.3.0 — 2026-10-16

- Added an agenda (list) view, ported from the Svelte 0.4.0: `view="agenda"` lists the days of the shown month that have events as an ordered list (each day a `<time datetime>` heading, then its events as buttons, or your `day` slot); `agendaEmptyDays` lists every day; `labels.agendaView` gates the switcher button and `labels.agendaEmpty` the empty-month message. `previous` / `next` step by month and `onNavigate` reports the month's range.

## 0.2.0 — 2026-10-14

- Added `showWeekNumbers`, `ranges` (marked ranges) and range selection (`selectedRange`, `onRangeSelect`: Shift+arrows extend, Enter confirms, Shift+click picks, Escape clears), ported from the Svelte 0.3.0.
- Added the one-day `day` view, `maxEvents` (`visibleEvents`, `hiddenCount`), event drag-and-drop and Alt+arrow keys (`onEventMove`, `eventProps`), period title, `hideOutsideDays`, `weekendDays` and multiple selection, ported from the Svelte 0.3.0.

## 0.1.0 — 2026-10-14

Initial release: a port of `@lilydesignsystem/svelte-calendar` 0.2.0 to
Vue 3. Week, four-week and padded month views; previous/next/today
navigation; APG grid keyboard model with roving tabindex; events placed
through a `day` scoped slot; picked day (`v-model:selectedDate`), disabled
days (`minDate`, `maxDate`, `isDisabled`), the `t` shortcut, and
`event-click` through the slot's `openEvent`. `view`, `anchorDate` and
`selectedDate` are `v-model`s; `navigate`, `day-click` and `event-click`
are emitted events.
