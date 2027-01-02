# Changelog — CalendarView (Blazor)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** a number, date or time box is no longer written over while you type in it. Removing one part of a date wiped all three, and a half-typed number such as "-5" could leave "5".

## 0.11.0 — 2026-12-31

- **Fixed:** the calendar works under a Content Security Policy without `'unsafe-eval'`. Moving focus and saving a file run from script files, not `eval`: it needs `LilyDesignSystem.Blazor.DataGrid` 0.13.0, which has `grid-dom.js` (tasks.md P108-T1).

## 0.10.0 — 2026-12-29

- Long events now appear throughout their span, including dates more than 10,000 days after the start. The grid and agenda expand only the days on screen. Exports skip invalid dates and keep the original dates of overlapping events.
- Added `Filter` and `SearchText` for event filtering and custom search. Rebinding lists after an in-place change now refreshes marked and selected days.

- Native date fields open on the stored day for `DateOnly` and `DateTime`. Leaving that day unchanged preserves the original value without reporting an edit.

## 0.9.0 — 2026-12-27

- **Added:** a save that can fail. `FieldEditHandler` saves an edit; the field is `aria-busy` and its editor stays open until its task ends, and a task that faults or is cancelled keeps the draft and shows `Labels.SaveFailed`, or your own reason from a `DataGridSaveException`. `OnFieldEdit` is raised once the save has succeeded, and `Labels.SavingEdit` is announced meanwhile. All 64 label packs have the words (unreviewed drafts except English) (tasks.md P89-T1b).
- **Fixed:** new events arriving above the one being edited took the focus from its editor, and in Chromium saved the half-typed value. The editor keeps its draft and its focus (P89-T1b).
- **Fixed:** an accepted field edit is announced as it is shown, not as it is stored: `Labels.EditAnnouncement` gets the option's label ("Bo", not its id "b") and a value with its own format, and so do the undo and redo announcements (tasks.md P89-T1d).
- **Fixed:** a mouse click on another field or button while a field is being edited was lost: saving on the press moved the control before the button was released. The edit is saved on the release, just before the control acts. The component listens for this on its root element only while an editor is open, and not where you set your own `@onmousedown`, `@onmouseup`, `@onmouseleave`, `@oncontextmenu` or `@ondragstart` on it (tasks.md P89-T1e).

## 0.8.1 — 2026-12-24

- **Fixed:** undo and redo overwrote a field someone else had changed since the edit, wrote to one that could no longer be edited, and reported an edit for a event that was gone. Such a step is now dropped, and `Labels.FieldUndoSkipped` announced when given (tasks.md P98-T5).

## 0.8.0 — 2026-12-16

- Released to NuGet with the changes made in `lily-design-system-blazor-calendar/` since 0.7.1; see the monorepo history for this directory.
- **Added:** `RangeSelection`: a date range in two presses, by touch, mouse or keyboard, with no Shift, in either order, previewed between (`data-range-preview`). `Labels.RangeStartAnnouncement` says the first end is chosen; Escape drops it. `IsRangeAllowed` refuses a range in every way of making one, and `Labels.RangeRefused` says so (tasks.md P97-T3).
- **Fixed:** `WeekendDays` takes 7 for Sunday, as `Intl`'s week information and ISO 8601 number it; `[6, 7]` had marked Saturday only (P97-T4).
- **Fixed:** `aria-selected` follows the choice, not the keyboard cursor. A screen reader was told the cursor's day was chosen, and in `MultipleSelection` none of the chosen days; the themes filled the cursor's day to match. Now the picked day, days or range is selected and filled, the cursor has only the tab stop and the focus ring, and a grid where several days can be chosen is `aria-multiselectable`. CSS that used `[aria-selected]` to find the cursor should use `[tabindex="0"]` (tasks.md P97-T8).
- **Fixed:** the weekday header cells carry `data-weekend` like the day cells, as in the other catalogs.

## 0.7.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.7.0 — 2026-10-18

- Added `CalendarViewLabels.PeriodTitleWithAnchor`: like `PeriodTitle` with the anchor date as a fourth argument, so a month or agenda title can name its month. It wins over `PeriodTitle` when both are set; `PeriodTitle` keeps its three arguments, so existing code compiles unchanged. Ported from the Svelte package.
- `ToCalendarLabels()` builds `CalendarViewLabels` from a label pack (not the date-dependent labels: weekday names, day names, period titles).

## 0.6.0 — 2026-10-17

- Added search: `Labels.Search` renders a field and `SearchValue` (bindable) keeps the events whose title and field text contain every typed word, in any order, ignoring case and diacritics; Escape clears it; `Labels.SearchAnnouncement`. The field carries the headless `search-input` class (written by hand, not composed).
- Added `EventCompare`, which orders a day's events (stable).
- Added copy to the clipboard: `Labels.Copy` (needs `ExportHeaders`), `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says); Alt+Arrow event moves follow the arrow.
- Added field `Validate` messages (`Labels.EditRefused`, `aria-invalid` on the open editor, cleared when the person types) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y, in the grid and in the agenda list) through `OnFieldEdit`, with `Labels.FieldUndoAnnouncement` / `FieldRedoAnnouncement`.
- Not yet ported from the Svelte package: filter, `agendaBelow` / `agendaDate`, range labels as text, composition from the headless layer.

## 0.5.0 — 2026-10-16

- Added typed event fields (`EventFields` as `DataGridColumn`s, `event.Values`, `Locale`), using the data grid's cell types, shown after each event's title in the agenda (editing is agenda-only).
- Added inline field editing (`OnFieldEdit`, each field's `Editable`): click a value; typed editors, Enter / Escape / blur, IME-safe, refused when invalid for the type, announced.
- Added export to CSV, TSV and Excel (`Labels.ExportCsv` etc., `Labels.ExportHeaders`, `ExportScope`, `ExportFilename`, `OnExport` / `ExportHandler`); dates are real dates in Excel.
- The package now references `LilyDesignSystem.Blazor.DataGrid`.

## 0.3.0 — 2026-10-16

- Added an agenda (list) view, ported from the Svelte 0.4.0: `View="CalendarViewMode.Agenda"` lists the days of the shown month that have events as an ordered list (each day a `<time datetime>` heading, then its events as buttons, or your `Day` template); `AgendaEmptyDays` lists every day; `Labels.AgendaView` gates the switcher button and `Labels.AgendaEmpty` the empty-month message. `previous` / `next` step by month and `OnNavigate` reports the month's range.

## 0.2.0 — 2026-10-14

- Added `showWeekNumbers`, `ranges` (marked ranges) and range selection (`selectedRange`, `onRangeSelect`: Shift+arrows extend, Enter confirms, Shift+click picks, Escape clears), ported from the Svelte 0.3.0.
- Added the one-day `day` view, `maxEvents` (`visibleEvents`, `hiddenCount`), event drag-and-drop and Alt+arrow keys (`onEventMove`, `eventProps`), period title, `hideOutsideDays`, `weekendDays` and multiple selection, ported from the Svelte 0.3.0.

## 0.1.0 — 2026-10-14

Initial release: a port of `@lilydesignsystem/svelte-calendar` 0.2.0 to
Blazor (net10.0). Week, four-week and padded month views; previous/next/today
navigation; APG grid keyboard model with roving tabindex; picked day
(`@bind-SelectedDate`), disabled days (`MinDate`, `MaxDate`, `IsDisabled`), the
`t` shortcut. `View`, `AnchorDate` and `SelectedDate` are bindable;
`OnNavigate`, `OnDayClick` and `OnEventClick` are `EventCallback`s. Day content
is the `Day` `RenderFragment<CalendarDayContext>`; by default a day number plus a
button per titled event.
