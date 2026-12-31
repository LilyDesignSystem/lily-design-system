# Changelog — CalendarView (Svelte)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.9.3 — 2026-12-29

- The code is unchanged from 0.9.2. Released straight to npm `latest`.

## 0.9.2 — 2026-12-29

- Date keys now require exact `YYYY-MM-DD` values, including when the date picker accepts surrounding spaces. Invalid dates can no longer stall event placement or agenda rendering. The calendar expands long events only over displayed days and keeps their original start and end dates in exports.

## 0.9.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.9.0 — 2026-12-27

- **Added:** a save that can fail. `onFieldEdit` may return a promise; the field is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and says so (`messages.savingEdit`, `messages.saveFailed`; tasks.md P89-T1b).
- **Changed:** a callback that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Fixed:** in Chromium, Tab from one field's editor to the next closed the next one at once and lost the focus.
- **Fixed:** the field that Tab opens after an edit starts from its value now. It started from the value it had before that edit, so a change the save itself made could be written over.
- **Fixed:** an accepted field edit is announced as it is shown, not as it is stored: `messages.editAnnouncement` gets the option's label ("Bo", not its id "b") and a value with its own format (tasks.md P89-T1d).
- **Added:** a development warning when `labels` is passed: the prop is now `messages`. It used to land on the root element in silence.
- **Fixed:** a click on another field or button while a field is being edited was lost: saving on the press moved or redrew the control before the button was released. The edit is saved when the click arrives, just before the control acts (tasks.md P89-T1c).

## 0.8.2 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.8.1 — 2026-12-24

- **Changed:** depends on `@lilydesignsystem/svelte-date-time-picker` `^0.2.2 || ^0.3.0 || ^0.4.0`.
- **Fixed:** undo and redo overwrote a field someone else had changed since the edit, wrote to one that could no longer be edited, and reported an edit for a event that was gone. Such a step is now dropped, and `messages.undoSkipped` announced when given (tasks.md P98-T5).
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).

## 0.8.0 — 2026-12-16

- **Changed:** depends on `@lilydesignsystem/svelte-date-time-picker` `^0.2.2 || ^0.3.0` while 0.3.0 reaches npm, then `^0.3.0` for this release.
- **Breaking:** the `labels` prop is renamed `messages`, and its type `CalendarViewLabels` → `CalendarViewMessages` (tasks.md P87-T5). The words a component shows are messages in ICU, FormatJS and Paraglide terms, and `labels` read as visible labels only. No alias: change `labels={…}` to `messages={…}`.
- **Breaking:** `nextCalendarViewId()` is removed (deprecated in the previous release). Ids come from `$props.id()`; pass `id` where a fixed one is needed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).
- **Fixed:** `aria-selected` follows the choice, not the keyboard cursor. A screen reader was told the cursor's day was chosen, and in `"multiple"` mode none of the chosen days; the themes filled the cursor's day to match. Now the picked day, days or range is selected and filled, the cursor has only the tab stop and the focus ring, and a grid where several days can be chosen is `aria-multiselectable`. CSS that used `[aria-selected]` to find the cursor should use `[tabindex="0"]` (tasks.md P97-T8).
- **Added:** `selectionMode="range"`: a date range in two presses, by touch, mouse or keyboard, with no Shift, in either order, previewed between (`data-range-preview`), with `aria-selected` on the days in it. `messages.rangeStartAnnouncement(date)` says the first end is chosen; Escape drops it. `isRangeAllowed(start, end)` refuses a range in every way of making one, and `messages.rangeRefused(start, end)` says so (tasks.md P97-T3).
- **Fixed:** `weekendDays` takes 7 for Sunday, as `Intl`'s week information and ISO 8601 number it; `[6, 7]` had marked Saturday only (P97-T4).

## 0.7.4 — 2026-12-15

- **Fixed:** `CalendarView`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1). The exported `next…Id()` function is deprecated and no longer used by the component.

## 0.7.3 — 2026-12-10

- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- **Fixed:** with no `day` snippet, the week, four-week and month grids drew no events while the agenda listed them (tasks.md
  P51-T7). Each event is now a `calendar-view-event` button in its day that opens it (`onEventClick`), as in the Angular, HTML,
  Nunjucks, Blazor and Alpine calendars.

## 0.7.2 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## 0.7.1 — 2026-11-05

- Depends on `svelte-headless` ^0.7.0.

## 0.7.0 — 2026-10-18

- `labels.periodTitle` receives a fourth argument, `anchorDate`, so a month or agenda title can name its month without the consumer tracking the date. Existing three-argument functions keep working.
- `svelte-headless` is now a peer dependency (`>=0.4.0 <1.0.0`), tested on 0.5.0.

## 0.6.0 — 2026-10-17

- Now composed from the headless layer: the search field is the headless `SearchInput` and a match is the headless `Mark` (the `search-input` / `mark` base classes join the existing `*-search` / `*-match` hooks, so the 57 themes style them too).
- Added `agendaBelow` (agenda on a narrow screen), `agendaDate` (hide the agenda date), right-to-left arrow keys (`isRtl`, `logicalKey`); the themes' today marker is a `currentColor` ring with a bold number, and the table fits a phone.
- Marked `ranges` labels are now real text and the cell's description; weekday headers carry `data-weekend`; the themes shade weekends and ranges.
- Added field `validate` (with `aria-invalid` and `labels.editRefused`) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `onFieldEdit`.
- Added copy to the clipboard (`labels.copy`, `copyAnnouncement`, `copyFailed`, `onCopy`; `toClipboardText`, `copyToClipboard`).
- Added `filter` and `eventCompare`.
- Period changes are announced however they happen (including a consumer setting `anchorDate` or `view`), through one effect; the first render stays silent.
- `minDate` / `maxDate` now bound navigation: Previous / Next go `aria-disabled` at the limit (focus kept), Today is inert when out of range, keyboard moves are clamped, and `labels.rangeLimit(limit, date)` announces the stop.

- Search: every word must appear (any order), ignoring case and diacritics; typed field text is searched; matches are highlighted with `<mark>` (not in the data grid's cells); `labels.searchAnnouncement(matches, total)`; Escape clears. The Gantt chart and calendar gain search (new).

## 0.5.0 — 2026-10-16

- Added typed event fields (`eventFields`, `event.values`) shown after each event's title in the agenda, with `fieldText` handed to the `day` snippet; uses the data grid's cell types.
- Added inline field editing in the agenda (`onFieldEdit`): typed editors, Enter / Escape / Tab, IME-safe, refused when invalid for the type, announced.
- Added export to CSV, TSV and Excel (`labels.exportCsv` etc., `labels.exportHeaders`, `exportScope`, `exportFilename`, `onExport`); dates are real dates in Excel.
- Ranges, the selected-date set and event lookups are computed once per change instead of per cell.

## 0.4.0 — 2026-10-16

- Added an agenda (list) view: `view="agenda"` lists the days of the shown month that have events as an ordered list (each day a `<time datetime>` heading, then its events as buttons, or your `day` snippet); `agendaEmptyDays` lists every day; `labels.agendaView` gates the switcher button and `labels.agendaEmpty` the empty-month message. `previous` / `next` step by month and `onNavigate` reports the month's range.

## 0.3.0 — 2026-10-14

- Added `showWeekNumbers` (a row header per week with the ISO week number; `labels.weekNumberHeader`, `labels.weekNumber`),
  `ranges` (marked ranges, `data-range="{kind}"`, also passed to the `day` snippet) and range selection: Shift+arrows extend
  a bindable `selectedRange` from the cursor, Enter confirms it through `onRangeSelect`, Shift+click picks one, Escape clears it
  (`data-in-range`, `data-range-start`, `data-range-end`; `labels.rangeAnnouncement`).
- Added a one-day `"day"` view (`labels.dayView`); `maxEvents` (the `day` snippet gets `visibleEvents` and `hiddenCount`);
  `onEventMove` with drag-and-drop of events between days (`eventProps(ev)` on the `day` snippet) and Alt+arrow keys on a focused
  event (`labels.eventMoveAnnouncement`); `labels.periodTitle`; `hideOutsideDays`; `weekendDays` (`data-weekend`);
  `selectionMode="multiple"` with a bindable `selectedDates`.

## 0.2.0 — 2026-10-14

- Renamed from `svelte-calendar-view` to `svelte-calendar`: the package is
  now `@lilydesignsystem/svelte-calendar`. The component (`CalendarView`)
  and its `.calendar-view*` class hooks are unchanged. The old name's
  0.1.0 stays on npm.
- Added `selectedDate` (bindable, shown as `data-selected`), `minDate`,
  `maxDate` and `isDisabled` (`aria-disabled`, focusable but not pickable),
  the `t` shortcut for today, and a working `onEventClick` through the
  `day` snippet's new `openEvent`, `selected` and `disabled` arguments.
- Research and ranked next ideas: spec §11.

## 0.1.0 — 2026-09-22

Initial release. Proposed and specced in
[spec/helpers/index.md § calendar contract](../spec/helpers/index.md),
then implemented here as the canonical (and, for now, only) catalog.
Composes `@lilydesignsystem/svelte-headless`'s `CalendarTable` family
(unmodified) and `@lilydesignsystem/svelte-date-time-picker`'s
exported civil-date arithmetic (`monthMatrix`, `weekdayOf`,
`firstDayOfWeekFor`, `addDays`, `addMonths`) and its calendar dialog's
own WAI-ARIA APG keyboard model, reused directly rather than
re-derived — the third helper (after `picker-bar` and `gantt-chart`)
to depend on a sibling helper.

Three view periods: a 7-day week, a rolling 28-day four-week window,
and a padded 42-day calendar month (leading/trailing adjacent-month
days carry `data-outside-period`), switched via a toolbar whose
buttons only render when their own label is supplied. Previous/next/
today navigation steps by the current view's own length. Keyboard
navigation mirrors `date-time-picker`'s own calendar-dialog grid
exactly, including its re-paging behaviour when the moved-to cursor
date falls outside the currently visible days. `events` (single-day
`date`, or multi-day `[start, end]`) are placed into day cells via a
consumer-supplied `day` snippet — this package owns placement only,
never event-card visual design. Every navigation announces the new
period through one `aria-live="polite"` status region. Event creation/
editing UI, drag-to-reschedule, day view, agenda/list view, recurring-
event expansion, timezone conversion, virtualization, multi-calendar/
resource views, and print/export are documented v1 non-goals, not
gaps — see spec/index.md §9.

`CalendarTableTD`'s own `selected` prop already means "the
roving-tabindex cursor" in that component's own doc comment (not a
separate date-picker-style persisted selection), so this package uses
it exactly on-label for its own keyboard cursor — unlike
`GanttTableTD`'s `active` prop, which `gantt-chart` found genuinely
overloaded, there was no workaround to design here. See spec/index.md
§3.

---

Lily™ and Lily Design System™ are trademarks.
