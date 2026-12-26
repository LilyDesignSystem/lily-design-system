# calendarView (Nunjucks) — Specification

A port of the canonical Svelte spec,
[lily-design-system-svelte-calendar/spec/index.md](../../lily-design-system-svelte-calendar/spec/index.md),
whose clauses §8.1–§8.21 each have a test in `calendar-view.test.ts`.
When the two disagree, the Svelte side wins.

## Differences from Svelte

- **Two parts.** `calendar-view.njk` renders the skeleton (toolbar, empty
  grid, status); `calendar-view.client.js` builds the weekday header and day
  cells, because which days appear needs civil-date arithmetic a template
  cannot do. This is the same split `gantt-chart` uses.
- **Callbacks are client init options**, as in every Nunjucks helper: `events`,
  `isDisabled`, `onNavigate`, `onDayClick`, `onEventClick`, `renderDay` (the
  `renderDay` option), and the function-valued labels (`previous`, `next`,
  `periodAnnouncement`, `weekday`, `weekdayAbbr`, `day`).
- **String labels are macro params** (`weekView`, `fourWeekView`, `monthView`,
  `today`, and the fixed `previousLabel`/`nextLabel` that name the arrows until
  hydration).
- **State is data attributes** on the root (`view`, `anchor-date`,
  `selected-date`, `today`, `min-date`, `max-date`, `locale`), so the SSR
  markup and the hydrated element agree and a consumer can read or set them.
- `setEvents(events)` on the init result replaces the events and re-renders.

## Composition

`@lilydesignsystem/nunjucks-headless`'s `calendar-table` macros for the grid
skeleton, and `@lilydesignsystem/nunjucks-date-time-picker`'s exported
civil-date arithmetic in the client.

## Svelte 0.3.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§13 there; clauses §8.22–§8.30): week numbers (`showWeekNumbers`), marked ranges (`ranges`, `data-range`) and range selection (`selectedRange`, `onRangeSelect`, `data-in-range`, `data-range-start`, `data-range-end`).

## Svelte 0.3.0 parity, round 3 (2026-10-14)

Ported from the Svelte canonical spec (§14 there; clauses §8.31–§8.50): the one-day view (`day`, `labels.dayView`), `maxEvents` (the day context gets `visibleEvents` and `hiddenCount`), event drag-and-drop with Alt+arrow keys (`onEventMove`, `eventProps`, `labels.eventMoveAnnouncement`), `labels.periodTitle`, `hideOutsideDays`, `weekendDays` (`data-weekend`) and multiple selection (`selectionMode`, `selectedDates`).

## Agenda view (2026-10-16)

Ported from the Svelte canonical (its spec "Agenda view", tests §8.64–§8.68): `view="agenda"` is the list counterpart of the month grid over the same period (`periodRange` treats it as the month; `periodDays` is empty). A plain `<ol class="calendar-view-agenda" aria-label>` with ordinary tab stops, no roving cursor, no selection keys. Each `<li class="calendar-view-agenda-day" data-date>` carries `data-today` / `aria-current="date"`, `data-weekend`, `data-range`, a `<time class="calendar-view-agenda-date" datetime>` heading (`labels.day(date, weekday, false)`, else the ISO date) and the day's events — client `renderAgendaDay` when given, otherwise a `.calendar-view-event` button per event (its `title` when a string, else its id) that fires `onEventClick`. Only days with events unless `agendaEmptyDays`; `labels.agendaEmpty` shows when there are none. Nunjucks: the SSR grid stays in the markup and is `hidden` while the agenda shows; the client builds the list in a `[data-lily-calendar-view-agenda]` holder before it.

## Typed event fields, inline editing, export (0.5.0, 2026-10-16)

Tests §8.69–§8.82. The data grid's cell types and export, applied to events.

- **Typed fields**: `eventFields` is a list of `{ id, header, type?, options?, numberFormat?, dateFormat?, parse?, exportValue?, exportable?, editable?, editLabel? }`, read from `event.values[id]`. `type` is a
  data-grid cell type; `resolveColumn` fills in the type's `format`, `compare` and `exportValue`, once per `eventFields` / `locale` change. With no `locale` a value shows as stored. The **agenda's default markup**
  shows each event's fields after its title (`<span class="calendar-view-event-fields">` of `.calendar-view-event-field` with `.calendar-view-event-field-name` and the value; empty fields are omitted from read-only
  events). A `renderDay` option (grid views, or a custom agenda) is handed `fieldText(event, fieldId)` and draws fields itself.
- **Inline editing (agenda)**: The client option `onFieldEdit({ eventId, fieldId, value, previous })` turns it on (the client can see its own option, so the macro needs no flag). `text`, `number`, `link`, `date`, `time`, `select` and `radio` fields edit; the others display and export only.
  The value becomes a `.calendar-view-field-button` (an ordinary tab stop, named by the header plus the value); clicking or activating it opens `.calendar-view-field-editor` (an `<input>` of the type, or a `<select>`
  of `options`). **Enter** commits, **Escape** cancels, blur commits, **Tab** / **Shift+Tab** commit and move to the event's next / previous editable field. The editor owns its keys, and while an IME is composing
  (`isComposing`, or `keyCode` 229) Enter, Escape and Tab belong to the IME. A value that does not fit the type is refused (the editor stays open, `labels.editInvalid`); an unchanged value reports nothing;
  `labels.editAnnouncement(title, header, text)`. After a commit or cancel focus returns to the field's button. Editing is agenda-only: the grid views have a roving date cursor and the consumer's `renderDay` option owns the
  events inside the cells.
- **Export**: `labels.exportCsv` / `exportTsv` / `exportExcel` each gate a `.calendar-view-export-button` (`data-calendar-export-format`) in a `.calendar-view-export` group named by `labels.export`; none renders without
  `labels.exportHeaders` (`title`, `start`, `end`). One row per dated event, by start date: title (its `title` when a string, else its id), first and last day (real dates in Excel; a single-day event repeats its date),
  then every `exportable` field. `exportScope` `"period"` (default: the events that touch the shown period) or `"all"`. Events with neither `date` nor `start`/`end` are left out. Formula-looking text is defused.
  the client option `onExport({ format, filename, eventCount, blob })` (the `exportfile` event carries the same) may return `false` to take over; otherwise the file is saved and `labels.exportAnnouncement` is announced. The buttons are disabled with nothing to export.
- **Virtualization**: deliberately not added. A calendar period is at most 42 day cells (or 31 agenda days), so windowing would only cost the keyboard cursor; `maxEvents` is the per-day cap that bounds a busy day.

**Nunjucks idioms.** The macro renders the export group (`labels.export`, `labels.exportCsv` / `exportTsv` / `exportExcel` and `labels.exportHeaders` — plain strings and an object of plain strings; the headers also go to the root's `data-lily-calendar-view-export-headers` for the client). Everything that carries data or a function is an `initCalendarView` option, as the events themselves already are: `eventFields` (functions such as a field's `parse` are allowed — it is client code), `onFieldEdit`, `exportFilename`, `exportScope`, `onExport`, and the function labels `editAnnouncement`, `editInvalid` and `exportAnnouncement`. The client fires `fieldedit` and `exportfile` on the root as well. Fields show in the agenda; `renderDay` / `renderAgendaDay` receive `fieldText(event, fieldId)` for anything else.

## Search, copy, keyboard, validation and undo (0.6.0)

- Added search: `labels.search` renders a field that keeps the events by title and field text; every typed word must appear (any order), ignoring case and diacritics; matches are marked with `<mark class="mark calendar-view-match">`; `labels.searchAnnouncement` announces the count; Escape clears.
- Added right-to-left arrow keys (`isRtl`, `logicalKey`; Alt+Arrow event moves follow the arrow).
- Added copy to the clipboard: `labels.copy` renders a button that puts the export (header row first, tab-separated) on the clipboard; `labels.copyAnnouncement`, `labels.copyFailed`, the client option `onCopy({ text, rowCount })` (return `false` to take over) and the `copy` event.
- Added field `validate` (the editor stays open with `aria-invalid`; `labels.editRefused` announces the reason) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) reported through `onFieldEdit` and the `fieldedit` event; `labels.fieldUndoAnnouncement` / `fieldRedoAnnouncement`.
- **Never over a later change** (P98-T5): undo applies only while the event still holds what the edit left, and redo only while it holds what the undo left. If `setEvents` brought another value since, the step is dropped, `onFieldEdit` is not called, and `labels.fieldUndoSkipped(event, field)` is announced when you give it. Write each edit into your events, as the calendar reads the value from them.
- **A save that can fail** (P89-T1b): the client option `onFieldEdit` may return a promise. Until it settles the field is `aria-busy`, its editor stays open and read-only, and `labels.savingEdit(event, header)` is announced; one save runs at a time. If it rejects, the draft stays with `labels.saveFailed(event, header)` beside it, or your own text if you reject with a string, and Enter tries again. An `Error`'s message is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded. A listener for the `fieldedit` event cannot return anything, so an app that saves slowly sets the option. Tests: `slow-save.test.ts`.
- **A click while editing** (P89-T1c): pressing another control of the component with a mouse or a finger leaves the editor, but the edit is saved, and the editor closed, only when that click arrives, just before the control acts on it. So nothing moves under the pointer and the click is not lost. A press that ends without a click (a drag, a context menu, a release elsewhere) saves straight after; Tab, or a press elsewhere on the page, saves at once.
- Added `eventCompare(a, b)`, which orders a day's events (stable).
- Not yet ported from the Svelte package: the headless `SearchInput` / `Mark` composition (the client builds the same markup by hand), filter, `agendaBelow` / `agendaDate`, range labels as text.

## A range in two presses (2026-12-18)

`selectionMode="range"` (tasks.md P97-T3; tests §8.149–§8.152, numbered as in the Svelte calendar): the first press (a tap, a click,
Enter or Space) chooses one end and the second the other, in either order; the same day twice is a one-day range. Between the two,
moving the pointer or the cursor previews the range (`data-in-range`, `data-range-preview`); `selectedRange` changes only when the range
is complete, so Escape drops the first end and leaves the earlier range. `labels.rangeStartAnnouncement(date)` should say what to do
next; `rangeAnnouncement` says the finished range. A disabled day is never an end; whether a range may cross one is the consumer's
`isRangeAllowed(start, end)`, which also governs Shift+arrows and Shift+click, with `labels.rangeRefused` for the reason.

`weekendDays` takes 7 as well as 0 for Sunday (P97-T4).

## Which day is selected (2026-12-18)

`aria-selected` says what is chosen, never where the cursor is (tasks.md P97-T8; tests §8.153–§8.155, numbered as in the Svelte
calendar): the picked day, the picked days, or every day of a range. With one choice the other days have no `aria-selected`; where
several days can be chosen they have `"false"` and the grid has `aria-multiselectable="true"`. The cursor has the one
`tabindex="0"`.

## Known limitations

- **Week numbers are ISO 8601 only.** `showWeekNumbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (`labels.weekNumberHeader`) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.
