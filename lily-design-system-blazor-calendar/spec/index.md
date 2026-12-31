# CalendarView (Blazor) — Specification

A port of the canonical Svelte spec,
[lily-design-system-svelte-calendar/spec/index.md](../../lily-design-system-svelte-calendar/spec/index.md),
whose clauses §8.1–§8.21 each have a test in `CalendarViewTests.cs`.
When the two disagree, the Svelte side wins.

## Differences from Svelte (idiom only)

- `View`, `AnchorDate`, `SelectedDate` are `Value` + `ValueChanged` pairs
  (`@bind-View` and so on). `View` is the `CalendarViewMode` enum.
- Callbacks are `EventCallback`s: `OnNavigate` (a `(View, Start, End)` tuple),
  `OnDayClick`, `OnEventClick`.
- The `day` snippet is the `Day` `RenderFragment<CalendarDayContext>`; its
  context carries `Selected`, `Disabled` and `OpenEvent`.
- `CalendarEvent` is typed (`Id`, `Date`, `Start`, `End`, `Title`) rather than an
  open record; `Title` feeds the default event button.
- `CalendarTableTD` has no `Selected`/`Today` parameters in this catalog, so
  `tabindex`, `aria-selected` and `aria-current` are ordinary attributes splatted
  through it. Focus follows the cursor via `focusOn` in the data grid's `grid-dom.js` after render, as in
  `KanbanBoard`; bUnit asserts intent, not real focus.
- Blazor cannot conditionally `preventDefault` a keydown; Arrow/Page keys may
  also scroll the page.

## Composition

`LilyBlazorHeadless`'s `CalendarTable` family, unmodified, and the static civil-date
arithmetic of the sibling `LilyDesignSystem.Blazor.DateTimePicker`.

## Svelte 0.3.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§13 there; clauses §8.22–§8.30): week numbers (`showWeekNumbers`), marked ranges (`ranges`, `data-range`) and range selection (`selectedRange`, `onRangeSelect`, `data-in-range`, `data-range-start`, `data-range-end`).

## Svelte 0.3.0 parity, round 3 (2026-10-14)

Ported from the Svelte canonical spec (§14 there; clauses §8.31–§8.50): the one-day view (`day`, `labels.dayView`), `maxEvents` (the day context gets `visibleEvents` and `hiddenCount`), event drag-and-drop with Alt+arrow keys (`onEventMove`, `eventProps`, `labels.eventMoveAnnouncement`), `labels.periodTitle`, `hideOutsideDays`, `weekendDays` (`data-weekend`) and multiple selection (`selectionMode`, `selectedDates`).

## Agenda view (2026-10-16)

Ported from the Svelte canonical (its spec "Agenda view", tests §8.64–§8.68): `View="CalendarViewMode.Agenda"` is the list counterpart of the month grid over the same period (`periodRange` treats it as the month; `periodDays` is empty). A plain `<ol class="calendar-view-agenda" aria-label>` with ordinary tab stops, no roving cursor, no selection keys. Each `<li class="calendar-view-agenda-day" data-date>` carries `data-today` / `aria-current="date"`, `data-weekend`, `data-range`, a `<time class="calendar-view-agenda-date" datetime>` heading (`labels.day(date, weekday, false)`, else the ISO date) and the day's events — the `Day` template when given, otherwise a `.calendar-view-event` button per event (its `title` when a string, else its id) that fires `OnEventClick`. Only days with events unless `AgendaEmptyDays`; `Labels.AgendaEmpty` shows when there are none.

## Event placement

[CalendarLayout.cs](../CalendarLayout.cs) indexes only the days in the current grid or agenda.
A month grid includes adjacent days. The agenda and `CalendarExportScope.Period` use the month itself.
Each export row keeps the event's original endpoints. An invalid, incomplete or reversed span contributes
no dates or export rows. `CalendarView.EventsByDay` returns the full inclusive span for callers that need
every covered day. Use `yyyy-MM-dd` dates in the range of `DateOnly`.

Rebinding event fields, marked ranges or selected dates refreshes the calendar even when the caller
reuses a list. Local focus changes reuse the current layout.

## Typed event fields, inline editing, export (0.5.0, 2026-10-16)

The data grid's cell types and export, applied to events; ported from the Svelte canonical with these Blazor idioms.

- **Typed fields**: `EventFields` is a list of `DataGridColumn` (the data grid's own record: `Id`, `Header`, `Type`, `Options`, `NumberFormat`, `DateFormat`, `TimeFormat`, `Parse`, `Validate`, `Exportable`, `ExportValue`, `Editable`, …), read from `event.Values[id]` (a `DataGridRow`). `Type` fills in the field's `Format`, `Compare` and `ExportValue` through the data grid's `CellTypes.Resolve`, once per `EventFields` / `Locale` change. With no `Locale` a value shows as stored. A field shows after each event's title in the agenda (editing is agenda-only) as a `.calendar-view-event-field`-style element holding its header (`.calendar-view-event-field-name`) and its value; a read-only event omits empty fields.
- **Date fields** use the calendar day of a `DateOnly` or `DateTime` for the native input, in `yyyy-MM-dd` format. The default parser keeps the stored value when the day is unchanged. Changing the day returns an ISO date string and clearing it returns `null`. A field's own `Parse` takes precedence.
- **Inline editing**: a field edits in place when its `Editable` is set, `OnFieldEdit` has a handler, the calendar is not `Readonly`. `Text`, `Number`, `Link`, `Date`, `Time`, `Select` and `Radio` fields edit; the others display and export only. The value becomes a `.calendar-view-field-button` (`tabindex="-1"` in the board and chart; named by the header plus the value); clicking it opens `.calendar-view-field-editor` (an `<input>` of the type, or a `<select>` of `Options`). **Enter** commits, **Escape** cancels, blur commits; the editor owns its keys (they never reach the grid), and an input method's composing keys (`"Process"`) never commit or cancel. A value that does not fit the type, or that `Validate` refuses, is refused: the editor stays open and `Labels.EditInvalid` is announced. An unchanged value reports nothing. **Blazor deviation:** Tab does not move to the next field's editor (a keydown handler cannot decide `preventDefault` per event); it moves on normally and the blur commits. `OnFieldEdit` receives a `CalendarFieldEdit` (`EventId`, `FieldId`, `Value`, `Previous`); `Labels.EditAnnouncement(title, header, text)`.
- **Export**: `Labels.ExportCsv` / `ExportTsv` / `ExportExcel` each gate a `.calendar-view-export-button` (`data-calendar-export-format`) in a `.calendar-view-export` group named by `Labels.Export`; none renders without `Labels.ExportHeaders` (a `CalendarExportHeaders`: `Title`, `Start`, `End`). One row per dated event, by start date: title, first and last day (real dates in Excel; a single-day event repeats its date), then every field with `Exportable`. `ExportScope`: `Period` (default: the events that touch the shown period) or `All`. Events with neither `Date` nor `Start`/`End` are left out. `ExportFilename` is the base name. `OnExport` is raised with the `DataGridExport`; `ExportHandler` returning `false` takes over the download; otherwise the file is saved and `Labels.ExportAnnouncement` is announced.
- **Virtualization**: deliberately not added. A calendar period is at most 42 day cells (or 31 agenda days), so windowing would only cost the keyboard cursor; `MaxEvents` is the per-day cap that bounds a busy day.
- **Dependency**: the package references `LilyDesignSystem.Blazor.DataGrid` (for `DataGridColumn`, `CellTypes`, `ExportData`, `DataGridExport`) rather than copying its sources; `TypedFields.cs` is the small internal helper that reads, formats, parses and exports one field.

## Search, copy, keyboard, validation and undo (0.6.0)

- Added search: `Labels.Search` renders a field and `SearchValue` (bindable) keeps the events whose title and field text contain every typed word, in any order, ignoring case and diacritics; Escape clears it; `Labels.SearchAnnouncement`. The field carries the headless `search-input` class (written by hand, not composed).
- `Filter` accepts or rejects each event before search. `SearchText` replaces the title and field text used for matching. Grid, agenda, copy and export all use the events that pass both tests.
- Added `EventCompare`, which orders a day's events (stable).
- Added copy to the clipboard: `Labels.Copy` (needs `ExportHeaders`), `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says); Alt+Arrow event moves follow the arrow.
- Added field `Validate` messages (`Labels.EditRefused`, `aria-invalid` on the open editor, cleared when the person types) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y, in the grid and in the agenda list) through `OnFieldEdit`, with `Labels.FieldUndoAnnouncement` / `FieldRedoAnnouncement`.
- **Never over a later change** (P98-T5): undo applies only while the event still holds what the edit left and the field can still be edited, and redo only while it holds what the undo left. Otherwise the step is dropped, `OnFieldEdit` is not called, and `Labels.FieldUndoSkipped(event, field)` is announced when you give it. Write each edit into your events, as the value now is read from them.
- **A save that can fail** (P89-T1b): give the calendar a `FieldEditHandler` (a `Func<CalendarFieldEdit, Task>`) that saves the edit. While its task runs the field is `aria-busy`, its editor stays open and read-only, and `Labels.SavingEdit(event, header)` is announced; one save runs at a time. `OnFieldEdit` is raised once it has succeeded, and is where to update your events. A task that faults or is cancelled keeps the draft with `Labels.SaveFailed(event, header)` beside it, or your own reason if you throw a `DataGridSaveException`, and Enter tries again. Other exceptions' text is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded. Tests: `CalendarViewSlowSaveTests.cs`.
- **A click while editing** (P89-T1e): pressing another control of the component with a mouse or a finger leaves the editor, but the edit is saved, and the editor closed, only on the release, just before the control acts on the click. So nothing moves under the pointer and the click is not lost. A drag, a context menu or the pointer leaving the component ends the press too; Tab, or a press elsewhere on the page, saves at once. The root element listens (`onmousedown`, `onmouseup`, `onmouseleave`, `oncontextmenu`, `ondragstart`) only while an editor is open; a consumer's own handler for any of these on the root replaces this, and leaving the editor then saves at once.

## A range in two presses (2026-12-18)

`RangeSelection` (tasks.md P97-T3; tests §8.149–§8.152, numbered as in the Svelte calendar): the first press (a tap, a click,
Enter or Space) chooses one end and the second the other, in either order; the same day twice is a one-day range. Between the two,
moving the pointer or the cursor previews the range (`data-in-range`, `data-range-preview`); `SelectedRange` changes only when the range
is complete, so Escape drops the first end and leaves the earlier range. `Labels.RangeStartAnnouncement` should say what to do
next; `Labels.RangeAnnouncement` says the finished range. A disabled day is never an end; whether a range may cross one is the consumer's
`IsRangeAllowed`, which also governs Shift+arrows and Shift+click, with `Labels.RangeRefused` for the reason.

`WeekendDays` takes 7 as well as 0 for Sunday (P97-T4).

## Which day is selected (2026-12-18)

`aria-selected` says what is chosen, never where the cursor is (tasks.md P97-T8; tests §8.153–§8.155, numbered as in the Svelte
calendar): the picked day, the picked days, or every day of a range. With one choice the other days have no `aria-selected`; where
several days can be chosen they have `"false"` and the grid has `aria-multiselectable="true"`. The cursor has the one
`tabindex="0"`.

## Known limitations

- **Week numbers are ISO 8601 only.** `ShowWeekNumbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (the week-number header label) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.
