# LilyDesignSystem.Blazor.Calendar

A headless, accessible calendar for Blazor: week, four-week and month views, previous/next/today,
keyboard navigation, a picked day, disabled days and event buttons. Composes the headless
`CalendarTable` family and the sibling `DateTimePicker`'s civil-date arithmetic. Ships no CSS.

See [spec/index.md](./spec/index.md) and [AGENTS.md](./AGENTS.md).

## Typed fields, editing and export

- **Typed fields and editing** (0.5.0): `EventFields` (`DataGridColumn`s) + `event.Values` show typed values; a field's `Editable` with an `OnFieldEdit` handler edits it in place. See the spec's "Typed" section.
- **Export** (0.5.0): `Labels.ExportCsv` / `ExportTsv` / `ExportExcel` plus `Labels.ExportHeaders` add CSV, TSV and Excel buttons.

## Install

```sh
dotnet add package LilyDesignSystem.Blazor.Calendar
```

## Quick start

```razor
@using LilyDesignSystem.Blazor.Helpers

<CalendarView Label="Appointments"
              @bind-View="view"
              @bind-AnchorDate="anchor"
              Today="2026-01-08"
              Events="events"
              Labels="labels"
              OnDayClick="d => picked = d"
              OnEventClick="e => opened = e.Id" />

@code {
    private CalendarViewMode view = CalendarViewMode.Month;
    private string anchor = "2026-01-15";
    private string? picked, opened;
    private readonly IReadOnlyList<CalendarEvent> events = new[]
    {
        new CalendarEvent { Id = "e1", Date = "2026-01-06", Title = "Check-up" },
    };
    private readonly CalendarViewLabels labels = new()
    {
        MonthView = "Month",
        Today = "Today",
        Previous = v => $"Previous {v}",
        Next = v => $"Next {v}",
        WeekdayAbbr = d => new[] { "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat" }[d],
    };
}
```

## Keyboard

Arrows move the cursor by a day or a week; Home/End go to the row's ends; PageUp/PageDown step by the
view's length; Enter/Space pick the day; `t` goes to today. Disabled days stay focusable but cannot be picked.

## Choosing a date range

`RangeSelection="true"` lets people choose a range with two presses: the first day, then the last, in either order, by touch, mouse or
keyboard. Nothing needs Shift. Put it in a `CalendarRangePicker` to name the question:

```razor
<CalendarRangePicker Label="Dates you will be away">
  <CalendarView Label="Dates"
                View="CalendarViewMode.Month"
                AnchorDate="2026-01-15"
                RangeSelection="true"
                IsRangeAllowed="(start, end) => !closedDays.Any(d => string.CompareOrdinal(d, start) >= 0 && string.CompareOrdinal(d, end) <= 0)"
                OnRangeSelect="range => Save(range.Start, range.End)"
                Labels="labels" />
</CalendarRangePicker>

@code {
    private CalendarViewLabels labels => words with
    {
        RangeStartAnnouncement = date => $"First day {Format(date)}. Choose the last day.",
        RangeAnnouncement = (start, end) => $"{Format(start)} to {Format(end)}",
        RangeRefused = (_, _) => "Those dates include a day we are closed. Choose a different last day.",
    };
}
```

- Escape drops the first day and keeps any earlier range.
- `RangeRefused` is only announced to screen readers; show the same words on the page for everyone.
- Offer typed dates too (`date-range` or two `date-field`s): a calendar is slow for dates a person already knows.

## Search, copy, keyboard, validation and undo (0.6.0)

- Added search: `Labels.Search` renders a field and `SearchValue` (bindable) keeps the events whose title and field text contain every typed word, in any order, ignoring case and diacritics; Escape clears it; `Labels.SearchAnnouncement`. The field carries the headless `search-input` class (written by hand, not composed).
- `Filter` accepts or rejects each event before search. `SearchText` replaces the title and field text used for matching. Grid, agenda, copy and export all use the events that pass both tests.
- Added `EventCompare`, which orders a day's events (stable).
- Added copy to the clipboard: `Labels.Copy` (needs `ExportHeaders`), `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says); Alt+Arrow event moves follow the arrow.
- Added field `Validate` messages (`Labels.EditRefused`, `aria-invalid` on the open editor, cleared when the person types) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y, in the grid and in the agenda list) through `OnFieldEdit`, with `Labels.FieldUndoAnnouncement` / `FieldRedoAnnouncement`.
- **Never over a later change** (P98-T5): undo applies only while the event still holds what the edit left and the field can still be edited, and redo only while it holds what the undo left. Otherwise the step is dropped, `OnFieldEdit` is not called, and `Labels.FieldUndoSkipped(event, field)` is announced when you give it. Write each edit into your events, as the value now is read from them.
- **A save that can fail** (P89-T1b): give the calendar a `FieldEditHandler` (a `Func<CalendarFieldEdit, Task>`) that saves the edit. While its task runs the field is `aria-busy`, its editor stays open and read-only, and `Labels.SavingEdit(event, header)` is announced; one save runs at a time. `OnFieldEdit` is raised once it has succeeded, and is where to update your events. A task that faults or is cancelled keeps the draft with `Labels.SaveFailed(event, header)` beside it, or your own reason if you throw a `DataGridSaveException`, and Enter tries again. Other exceptions' text is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded.

## Known limitations

- **Week numbers are ISO 8601 only.** `ShowWeekNumbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (the week-number header label) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.
