# CalendarView (Svelte helper)

A reusable Svelte 5 headless **calendar viewing surface** — week,
rolling four-week, or calendar-month browse. It composes
`@lilydesignsystem/svelte-headless`'s `CalendarTable` family
(unmodified) and `@lilydesignsystem/svelte-date-time-picker`'s civil-date
arithmetic and calendar-dialog keyboard model. Ships no CSS: every
visual detail is the consumer's, via kebab-case class hooks and
`data-*` attributes.

This is a _viewing_ helper, not a date-selection input
(`date-time-picker` already owns that) and not a date-range picker
(`CalendarRangePicker` already owns that) — see
[spec/index.md](./spec/index.md) for the full contract and the
research behind the three view periods and the keyboard model.

## Usage

```svelte
<script lang="ts">
  import CalendarView from "@lilydesignsystem/svelte-calendar";
  import type {
    CalendarEvent,
    CalendarView as CalendarViewMode,
  } from "@lilydesignsystem/svelte-calendar";

  let view = $state<CalendarViewMode>("month");
  let anchorDate = $state("2026-01-15");

  const events: CalendarEvent[] = [
    { id: "e1", date: "2026-01-06", title: "Flu clinic" },
    { id: "e2", start: "2026-01-19", end: "2026-01-23", title: "On call" },
  ];
</script>

<CalendarView
  label="Appointments"
  bind:view
  bind:anchorDate
  {events}
  today="2026-01-08"
  messages={{
    weekView: "Week",
    fourWeekView: "4 weeks",
    monthView: "Month",
    previous: (v) => `Previous ${v}`,
    next: (v) => `Next ${v}`,
    today: "Today",
    periodAnnouncement: (v, start, end) => `Showing ${v} from ${start} to ${end}`,
    weekday: (wd) =>
      ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][wd],
    weekdayAbbr: (wd) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][wd],
    day: (isoDate, wd, outside) =>
      `${Number(isoDate.slice(8))}${outside ? " (outside month)" : ""}`,
  }}
  onDayClick={(isoDate) => console.log("clicked", isoDate)}
>
  {#snippet day({ date, events, isToday })}
    {#each events as event (event.id)}
      <span class="calendar-view-event">{event.title}</span>
    {/each}
  {/snippet}
</CalendarView>
```

## Props

**Rescheduling needs a focusable event element.** `eventProps(event)` makes an event draggable and carries `data-event-id`, but adds no `tabindex`: Alt+arrow only fires when focus is on (or inside) an element with `data-event-id`, so give that element `tabindex="0"` (or render a `<button>`) in your `day` snippet.

See [spec/index.md §5](./spec/index.md#5-props) for the full table.
Required: `label`, `view`, `anchorDate`. Every optional `messages.*`
field gates the control it names — the toolbar itself renders only
when at least one view-switcher label is supplied.

## Behaviour

- **View periods** include a day, a week, four rolling weeks, a
  padded month grid (42 days) and the month's agenda. Adjacent-month
  days in the grid carry `data-outside-period`.
- **Navigation**: previous/next step by the current view's own
  length; today (when the `today` prop is supplied) jumps to it
  without changing view.
- **Events**: `date` for a single day, or `start`/`end` for a
  multi-day range; placed into each covered day's `day` snippet.
  Use valid ISO dates in chronological order. The calendar skips
  invalid spans. Long events appear on every covered day in view
  and keep their original dates in exports.
- **Keyboard**: the same WAI-ARIA APG calendar grid model
  `date-time-picker`'s own dialog already implements — arrow keys,
  `Home`/`End`, `PageUp`/`PageDown` — including re-paging when the
  cursor moves outside the visible days.
- **Announcements**: every navigation announces the new period via one
  `aria-live="polite"` region.
- **Typed event fields and editing** (0.5.0): `eventFields` + `event.values` show typed values in the agenda; `onFieldEdit` edits them in place. See [spec §16](./spec/index.md#16-typed-event-fields-inline-editing-export-hot-path-caching-050-2026-10-16).
- **Export** (0.5.0): `messages.exportCsv` / `exportTsv` / `exportExcel` plus `messages.exportHeaders` add CSV, TSV and Excel buttons for the shown period's (or every) event.

## Choosing a date range

`selectionMode="range"` lets people choose a range with two presses: the first day, then the last, in either order, by touch, mouse or
keyboard. Nothing needs Shift. Put it in a `CalendarRangePicker` to name the question:

```svelte
<CalendarRangePicker label="Dates you will be away">
  <CalendarView
    label="Dates"
    view="month"
    bind:anchorDate
    selectionMode="range"
    bind:selectedRange
    isRangeAllowed={(start, end) => !closedDays.some((d) => d >= start && d <= end)}
    onRangeSelect={(start, end) => save(start, end)}
    messages={{
      ...labels,
      rangeStartAnnouncement: (date) => `First day ${format(date)}. Choose the last day.`,
      rangeAnnouncement: (start, end) => `${format(start)} to ${format(end)}`,
      rangeRefused: () => "Those dates include a day we are closed. Choose a different last day.",
    }}
  />
</CalendarRangePicker>
```

- Escape drops the first day and keeps any earlier range.
- `rangeRefused` is only announced to screen readers; show the same words on the page for everyone.
- Offer typed dates too (`date-range` or two `date-field`s): a calendar is slow for dates a person already knows.

## Period announcements and limits (0.6.0)

The shown period is announced (`messages.periodAnnouncement`) whenever it changes, however it changed. `minDate` / `maxDate` bound navigation as well as picking: Previous / Next go `aria-disabled` at the limit, Today is inert out of range, keyboard moves are clamped, and `messages.rangeLimit(limit, date)` announces the stop. See spec §18.

## Filtering and sorting (0.6.0)

- **`filter(event)`** hides events it rejects in every view, combining with `search` (both must pass).
- **`eventCompare(a, b)`** orders the events within a day, and so in the agenda; stable.

## Export: copy to clipboard (0.6.0)

- **Copy to clipboard**: `messages.copy` names a button (`data-…-export-format="copy"`; for the kanban board, Gantt chart and calendar it also needs `messages.exportHeaders`, like the downloads) that puts exactly what a download would hold — the same events, scope and order, header row first — on the clipboard as tab-separated text (`toClipboardText`: no byte-order mark, formula text defused), ready to paste into a spreadsheet. `copyToClipboard` uses the async Clipboard API and falls back to a `copy` event that carries the text (`execCommand("copy")`), so it also works in a modal dialog and never moves focus; it never throws. `messages.copyAnnouncement(rowCount)` is announced, `messages.copyFailed` when neither path worked, and `onCopy({ text, rowCount })` may return `false` to take over (nothing is copied).

## In-place edit: validation, undo and redo (0.6.0)

- **Field `validate(value, values)`** refuses a value of the right type that is not acceptable: return the reason. The editor stays open with `aria-invalid="true"` (cleared as soon as the user types again) and `messages.editRefused(event, header, reason)` is announced, falling back to `messages.editInvalid`. Undo and redo work from anywhere in the calendar.
- **Undo and redo**: every accepted edit is remembered (the latest 100). Ctrl/Cmd+Z puts the earlier value back and Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies one, both **through `onFieldEdit`** with the restored value and the one it replaced — the consumer owns the data, so an undo is reported like an edit, and an undo is not itself recorded. A new edit ends the redo chain. Inside a field editor the browser's own undo is left alone; nothing happens in a `readonly` component or without `onFieldEdit`. `messages.undoAnnouncement(event, header, text)` / `messages.redoAnnouncement(event, header, text)` are announced. The stacks are the pure `edit-history.ts` (`recordEdit`, `undoEdit`, `redoEdit`, `historyKey`).
- **Never over a later change** (P98-T5): undo applies only while the event still holds what the edit left and the field can still be edited, and redo only while it holds what the undo left. Otherwise the step is dropped, `onFieldEdit` is not called, and `messages.undoSkipped(event, field)` is announced when you give it. Write each edit into your events, as the value now is read from them.
- **A save that can fail** (P89-T1b): `onFieldEdit` may return a promise. Until it settles the field is `aria-busy`, its editor stays open and read-only, and `messages.savingEdit(event, header)` is announced; one save runs at a time. If it rejects, the draft stays with `messages.saveFailed(event, header)` beside it, or your own text if you reject with a string, and Enter tries again. An `Error`'s message is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded.

## Weekend, holiday and time-off indicators (0.6.0)

- **Marked ranges** (`ranges`: `{ start, end, kind?, label? }`, already there for holidays, closures and terms) now carry their `label` as real text: shown beside the day number (and the agenda date) when there is no `day` snippet, and read as the cell's description (`aria-describedby` a hidden span, several labels joined with ", "), so a screen reader hears why a day is marked and the day is never colour-only. A range without a label marks the day and adds no text. A `day` snippet still receives `ranges` and renders its own.
- **Weekends**: the weekday header cells now carry `data-weekend` like the day cells (`weekendDays`, never defaulted).
- **Shading** is CSS and ships in the 74 reference themes: weekend cells are tinted; a day inside a range is tinted and striped.

## Narrow screens, agenda dates, today and direction (0.6.0)

- **Agenda on a narrow screen.** `agendaBelow` (pixels, for example `640`) makes a viewport narrower than that read as the agenda view; the `view` prop is untouched, so a wide screen goes back to it. A view the user picks with the switcher is respected until the screen is wide again. It uses `matchMedia` after mount (a server renders `view`); without `matchMedia` nothing changes. This replaces a hand-written `matchMedia` switch in the app.
- **Hide the agenda date.** `agendaDate={false}` hides the date beside each day's events visually (a clipped, one-pixel `<time datetime>` with `data-visually-hidden`), so a layout that shows its own date can drop it and a screen reader still gets it. Default `true`.
- **Today holds its contrast.** The reference themes mark today with a ring in the cell's own text colour (`currentColor`) and a bold number, never a fill: it stays readable on a light page, a dark page and a selected cell, and says "today" without colour. The calendar table is `table-layout: fixed` with `min-width: 0` day cells that wrap, so a phone never clips them.
- **Right-to-left.** The horizontal arrows are visual: in a right-to-left layout (the nearest `dir`) ArrowLeft goes to the next day, and Shift+Arrow and Alt+Arrow (moving an event) follow the arrow. Up, Down, Home, End and the page keys are unchanged. `isRtl` / `logicalKey` are exported.
- Tests §8.131–§8.146, including a complete Chinese bundle that must leave no English in the DOM.

## Search (0.6.0)

`search` (bindable; the field renders when `messages.search` names it) narrows the events: every word must appear, in any order, ignoring case and diacritics. New: the calendar had no search. Only matching events show, in every view (week, four-week, month, agenda); the default text is the event title and every field's text (`searchText` replaces it). The agenda wraps matches in `<mark class="calendar-view-match">`; `messages.searchAnnouncement(matches, total)` is announced; Escape clears. Exports hold what the search leaves. See spec §17.

## Export file name

`exportFilename` (default `"calendar"`) is the base of an export's file name; `.csv`, `.tsv` or `.xlsx` is added.

## Non-goals (v1)

Event creation UI, recurring-event expansion, timezone conversion, virtualization, multi-calendar/resource views, print layout. (In-place field editing, drag and Alt+arrow rescheduling, the day and agenda views, and copy export, once listed here, have shipped.) See
[spec/index.md §9](./spec/index.md#9-non-goals) for why each is out.

## Known limitations

- **Week numbers are ISO 8601 only.** `showWeekNumbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (`messages.weekNumberHeader`) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.

---

Lily™ and Lily Design System™ are trademarks.
