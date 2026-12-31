# DateTimePicker — Specification

Single source of truth for the `lily-design-system-blazor-date-time-picker`
Blazor helper. This file drives implementation, testing, and documentation:
anything not in this spec is out of scope; anything in this spec must be
exercised by a test.

This package is a port of the canonical Svelte helper
[`@lilydesignsystem/svelte-date-time-picker`](../../lily-design-system-svelte-date-time-picker/spec/index.md).
Per [`AGENTS/helpers.md`](../../AGENTS/helpers.md), Svelte is canonical:
the behaviour contract below is the Svelte contract, and the §7 clause
numbering is deliberately identical so the two suites can be read side by
side. Where Blazor forces a difference it is called out in §9 rather than
quietly absorbed.

Sibling files in this directory's parent:

- `DateTimePicker.razor` — Razor markup
- `DateTimePicker.razor.cs` — C# code-behind (partial class): state, keys and events
- `DateTimePicker.Dates.cs` — the same partial class: dates, typed text and cultures, as pure functions
- `DateTimePickerTests.cs` — bUnit + xUnit spec exercising every clause in §7
- `index.md` — user-facing guide
- `docs/accessibility.md` — tradeoffs, stated plainly

---

## 1. Goal

Give a Blazor 10 application a drop-in, headless control for collecting a
**date**, a **time**, or **both**, that:

1. Renders a text field plus an icon button that opens a WAI-ARIA APG
   **Date Picker Dialog**: a month grid with a full keyboard contract.
2. Is **locale-correct by construction** — month names, weekday names,
   first day of week, numeric field order, 12- vs 24-hour clock and
   day-period names all come from .NET's `CultureInfo` /
   `DateTimeFormatInfo`, never from a baked-in table.
3. Accepts **typed input** as well as pointer and keyboard selection.
4. Constrains selection with `Min`, `Max`, and an arbitrary
   `IsDateDisabled` predicate.
5. Ships zero CSS — the consumer styles every visual aspect via the
   `date-time-picker` class hooks.

### 1.1 Relationship to the DHCW date picker

This helper implements everything in the Digital Health and Care Wales
`nhsw-date-picker` (see the canonical Svelte spec §1.1 for the citation),
which is the closest published prior art in the NHS space and the reason
this package exists. Feature parity is in §8; the deliberate departures are
in §9 of the **canonical Svelte spec**, and apply here unchanged except
where this file's own §9 documents a further Blazor-specific difference.

## 2. Non-goals

Identical to the canonical spec §2:

- **Time zones.** The value is a civil date and/or wall-clock time with no
  zone attached, backed by `DateOnly` / `TimeOnly` rather than a zoned
  `DateTime`.
- **Seconds, or sub-minute precision.**
- **Ranges.** Use `calendar-range-picker` (not yet ported) for a start/end pair.
- **Recurrence.**
- **Persistence.** Unlike the three preference helpers, this does not write
  to `localStorage`.
- **Relative-date parsing** ("tomorrow", "next Friday").
- **Shipped positioning CSS** for the dialog. The package stays headless.

## 3. Architectural decisions

- **Civil dates, never local-midnight `DateTime`.** `DateOnly` has no time
  zone attached at all — the .NET analogue of the Svelte canonical's
  UTC-epoch-day arithmetic, and the correct fix for the same defect: a
  zoned `DateTime` constructed at local midnight can resolve to the wrong
  calendar day across a DST boundary. `ToEpochDay` / `FromEpochDay` are
  still exported as pure functions, for parity with the other ports'
  surface area, but are thin wrappers over `DateOnly.DayNumber`.
- **ISO 8601 is the value contract.** `YYYY-MM-DD`, `HH:MM`, or
  `YYYY-MM-DDTHH:MM`.
- **Pending state is separate from `Value`.** Selection inside the dialog
  writes to private pending fields; only Confirm (or a day click in
  `ConfirmOnSelect` mode) writes to `Value`. Without this split, Cancel and
  Escape have nothing to revert to.
- **A real focus trap, because `aria-modal="true"` is a promise.** The
  browser does not enforce it. Blazor's declarative `@onkeydown` cannot
  conditionally `preventDefault` a key based on where focus currently is —
  that decision needs `document.activeElement` at the instant of the
  keypress, which is only knowable synchronously in the browser — so the
  Tab-trap is the one piece of this component genuinely implemented in
  injected JS. See §9.
- **`Labels` arrives as one object.** Same reasoning as the Svelte
  canonical: ten user-facing strings as ten flat parameters is a call site
  nobody can read.
- **Fixed six-row grid.**
- **No runtime dependency beyond `Microsoft.AspNetCore.Components.Web`.**
  No date library. `CultureInfo` / `DateTimeFormatInfo` / `ISOWeek` and
  `DateOnly` / `TimeOnly` arithmetic cover everything in scope.

## 4. Public API

### 4.1 Parameters

| Parameter              | Type                                         | Required | Default                                                   | Purpose                                                                                             |
| ---------------------- | -------------------------------------------- | -------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `Label`                | `string`                                     | yes      | —                                                         | Accessible name for **both** the trigger button and the dialog.                                     |
| `Labels`               | `DateTimePickerLabels`                       | yes      | —                                                         | Every other user-facing string. See §4.2.                                                           |
| `Mode`                 | `DateTimeMode`                               | no       | `Date`                                                    | What to collect: `Date`, `Time`, or `DateTime`.                                                     |
| `Value`                | `string`                                     | no       | `""`                                                      | ISO value.                                                                                          |
| `ValueChanged`         | `EventCallback<string>`                      | no       | —                                                         | Two-way binding partner for `Value`, enabling `@bind-Value`.                                        |
| `Locale`               | `string?`                                    | no       | runtime default                                           | BCP 47 tag driving all formatting.                                                                  |
| `Min`                  | `string?`                                    | no       | —                                                         | Earliest selectable date, ISO.                                                                      |
| `Max`                  | `string?`                                    | no       | —                                                         | Latest selectable date, ISO.                                                                        |
| `IsDateDisabled`       | `Func<string, bool>?`                        | no       | —                                                         | Veto individual dates.                                                                              |
| `Today`                | `string?`                                    | no       | the device's date                                         | Today's ISO date: the marked day, the month an empty picker opens on and the base of the shortcuts. |
| `FirstDayOfWeek`       | `int?`                                       | no       | from `Locale`                                             | 0 or 7 = Sunday, 1 = Monday … 6 = Saturday.                                                         |
| `MinuteStep`           | `int`                                        | no       | `1`                                                       | Granularity of the minute select.                                                                   |
| `Hour12`               | `bool?`                                      | no       | from `Locale`                                             | 12-hour clock.                                                                                      |
| `ShowWeekNumbers`      | `bool`                                       | no       | `false`                                                   | Render an ISO-8601 week column. ISO 8601 only; see Known limitations.                               |
| `Shortcuts`            | `IReadOnlyList<DateTimeShortcut>`            | no       | empty                                                     | Quick-pick buttons.                                                                                 |
| `ConfirmOnSelect`      | `bool?`                                      | no       | `Mode == Date`                                            | Commit and close on day click.                                                                      |
| `Name`                 | `string`                                     | no       | `"date-time"`                                             | `name` of the hidden input.                                                                         |
| `InputId`              | `string?`                                    | no       | generated                                                 | `id` of the text field, for a consumer `<label for>`.                                               |
| `DescribedBy`          | `string?`                                    | no       | —                                                         | Forwarded as `aria-describedby`.                                                                    |
| `Placeholder`          | `string?`                                    | no       | —                                                         | Placeholder for the text field.                                                                     |
| `Disabled`             | `bool`                                       | no       | `false`                                                   | Disable the whole control.                                                                          |
| `ReadOnly`             | `bool`                                       | no       | `false`                                                   | Show the value, refuse edits.                                                                       |
| `Required`             | `bool`                                       | no       | `false`                                                   | Mark the field required.                                                                            |
| `FormatValue`          | `Func<string, string>?`                      | no       | culture-driven                                            | Override field rendering.                                                                           |
| `ParseInput`           | `Func<string, string?>?`                     | no       | §5.4                                                      | Override typed-text parsing.                                                                        |
| `ChildContent`         | `RenderFragment<DateTimePickerContext>?`     | no       | the calendar glyph                                        | **Replaces the glyph inside the button.**                                                           |
| `OnChange`             | `EventCallback<string>`                      | no       | —                                                         | Fires after a value is committed.                                                                   |
| `OnShortcut`           | `EventCallback<(string Id, string IsoDate)>` | no       | —                                                         | Fires when a shortcut is used.                                                                      |
| `OnInvalidInput`       | `EventCallback<string>`                      | no       | —                                                         | Fires when typed text will not parse.                                                               |
| `CssClass`             | `string`                                     | no       | `""`                                                      | Extra CSS class on the root `<div>`.                                                                |
| `TimeZone`             | `string`                                     | no       | `""`                                                      | Selected IANA zone, or `""` for none. Rides `{Name}-time-zone` and `data-time-zone`. See §5.9.      |
| `TimeZones`            | `IReadOnlyList<string>?`                     | no       | `TimeZoneInfo.GetSystemTimeZones()` converted to IANA ids | Zones offered by the select.                                                                        |
| `TimeZoneLabels`       | `IReadOnlyDictionary<string, string>?`       | no       | `null`                                                    | Display text per zone id; unlisted zones show their id.                                             |
| `TimeZoneChanged`      | `EventCallback<string>`                      | no       | —                                                         | Fires once per applied zone change.                                                                 |
| `AdditionalAttributes` | unmatched attributes                         | no       | —                                                         | Spread onto the root `<div>`.                                                                       |

```csharp
public enum DateTimeMode { Date, Time, DateTime }

public readonly record struct CivilDate(int Year, int Month, int Day);
public readonly record struct CivilTime(int Hour, int Minute);

public sealed class DateTimeShortcut
{
    public required string Id { get; init; }
    public required string Label { get; init; }
    public int? Days { get; init; }
    public int? Months { get; init; }
    public string? Date { get; init; }
}

public sealed class DateTimePickerLabels
{
    public required string PreviousYear { get; init; }
    public required string PreviousMonth { get; init; }
    public required string PreviousWeek { get; init; }
    public required string PreviousDay { get; init; }
    public required string NextDay { get; init; }
    public required string NextWeek { get; init; }
    public required string NextMonth { get; init; }
    public required string NextYear { get; init; }
    public required string Confirm { get; init; }
    public required string Cancel { get; init; }
    public string? Hour { get; init; }
    public string? Minute { get; init; }
    public string? Meridiem { get; init; }
    public string? Week { get; init; }
    public Func<int, string>? WeekNumber { get; init; } // a week cell's accessible name, e.g. "Week 12"
    public Func<string, string, string>? RangeLimit { get; init; } // ("min" | "max", ISO date), shown and announced at a limit
    public string? Month { get; init; } // the month select renders only when supplied
    public string? Year { get; init; } // the year select renders only when supplied
    public string? Clear { get; init; }
    public string? TimeZone { get; init; }
    public string? Invalid { get; init; }
    public string? Instructions { get; init; }
}

public sealed class DateTimePickerContext
{
    public required string Value { get; init; }
    public required bool Open { get; init; }
    public required string Display { get; init; }
}
```

The optional `DateTimePickerLabels` entries gate optional UI, exactly as
`SharePicker`'s `CopyLabel` gates its copy item: a control whose accessible
name was invented in English is the defect this package exists to avoid, so
the component would rather not render a control than name it for you.
`Invalid` and `Instructions` follow the same rule for announcements:
without `Invalid`, refusing typed text flips `aria-invalid` but announces
nothing; without `Instructions`, the dialog carries no keyboard help.
Supplying both is strongly recommended.

### 4.2 `DateTimePickerLabels` — see the class above

Same six required / seven optional split as the canonical spec's §4.2
table, including the `invalid` / `instructions` entries added in the
canonical accessibility hardening (as `Invalid` / `Instructions` here).

### 4.3 DOM contract

```html
<div
  class="date-time-picker {CssClass}"
  id="{rootId}"
  data-mode="date"
  ...AdditionalAttributes
>
  <input
    type="hidden"
    name="{Name}"
    value="{Value}"
  />
  <!-- Only when Labels.TimeZone: the zone's own form participation. -->
  <input
    type="hidden"
    name="{Name}-time-zone"
    value="{TimeZone}"
  />

  <div class="date-time-picker-field">
    <input
      class="date-time-picker-input"
      id="{fieldId}"
      type="text"
      autocomplete="off"
      value="{display}"
      aria-invalid="true|absent"
      aria-errormessage="{statusId} while invalid, when Labels.Invalid"
    />
    <button
      type="button"
      class="date-time-picker-button"
      aria-label="{Label}"
      aria-haspopup="dialog"
      aria-expanded="false"
      aria-controls="{dialogId}"
    >
      <span
        class="date-time-picker-icon"
        aria-hidden="true"
        >📅︎</span
      >
    </button>
    <div
      class="date-time-picker-tooltip"
      role="tooltip"
      id="{tooltipId}"
      hidden
    >
      {Label}
    </div>
  </div>

  <!-- Only when Labels.Invalid: always present, empty while valid. -->
  <span
    class="date-time-picker-status"
    id="{statusId}"
    role="status"
  ></span>

  <div
    class="date-time-picker-dialog"
    id="{dialogId}"
    role="dialog"
    aria-modal="true"
    aria-label="{Label}"
    tabindex="-1"
    hidden
    aria-describedby="{instructionsId} when Labels.Instructions"
  >
    <!-- Only when Labels.Instructions: keyboard help, spoken on open. -->
    <p
      class="date-time-picker-instructions"
      id="{instructionsId}"
    >
      …
    </p>

    <div class="date-time-picker-header">
      <button
        class="date-time-picker-previous-year"
        aria-label="…"
      >
        …
      </button>
      <button
        class="date-time-picker-previous-month"
        aria-label="…"
      >
        …
      </button>
      <button
        class="date-time-picker-previous-week"
        aria-label="…"
      >
        …
      </button>
      <button
        class="date-time-picker-previous-day"
        aria-label="…"
      >
        …
      </button>
      <span
        class="date-time-picker-period"
        id="{periodId}"
        aria-live="polite"
        >March 2026</span
      >
      <button
        class="date-time-picker-next-day"
        aria-label="…"
      >
        …
      </button>
      <button
        class="date-time-picker-next-week"
        aria-label="…"
      >
        …
      </button>
      <button
        class="date-time-picker-next-month"
        aria-label="…"
      >
        …
      </button>
      <button
        class="date-time-picker-next-year"
        aria-label="…"
      >
        …
      </button>
    </div>

    <!-- Only when Labels.TimeZone. Before the grid: the zone is chosen
         before the instant. The empty first option is the "no zone" state. -->
    <div class="date-time-picker-time-zone">
      <label
        class="date-time-picker-time-zone-label"
        for="{timeZoneId}"
        >…</label
      >
      <select
        class="date-time-picker-time-zone-select"
        id="{timeZoneId}"
      >
        <option value=""></option>
        <option value="Africa/Abidjan">Africa/Abidjan</option>
        <!-- … one per zone in TimeZones, default the runtime's TimeZoneInfo list converted to IANA ids … -->
      </select>
    </div>

    <table
      class="date-time-picker-calendar"
      role="grid"
      aria-labelledby="{periodId}"
    >
      <thead>
        <tr>
          <th
            class="date-time-picker-week-heading"
            scope="col"
            abbr="…"
          >
            …
          </th>
          <th
            class="date-time-picker-weekday"
            scope="col"
            abbr="Monday"
          >
            Mo
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th
            class="date-time-picker-week"
            scope="row"
          >
            10
          </th>
          <td
            role="gridcell"
            aria-selected="true|false"
          >
            <button
              class="date-time-picker-day"
              data-date="2026-03-01"
              data-outside
              data-today
              data-selected
              data-disabled
              tabindex="0|-1"
              aria-label="Sunday 1 March 2026"
              aria-current="date"
              aria-disabled="true|absent"
            >
              1
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="date-time-picker-time">
      <label
        class="date-time-picker-time-label"
        for="…"
        >…</label
      >
      <select class="date-time-picker-hour">
        …
      </select>
      <select class="date-time-picker-minute">
        …
      </select>
      <select class="date-time-picker-meridiem">
        …
      </select>
    </div>

    <div class="date-time-picker-shortcuts">
      <button
        class="date-time-picker-shortcut"
        data-shortcut-id="today"
      >
        …
      </button>
    </div>

    <div class="date-time-picker-footer">
      <button class="date-time-picker-clear">…</button>
      <button class="date-time-picker-cancel">…</button>
      <button class="date-time-picker-confirm">…</button>
    </div>
  </div>
</div>
```

**Tooltip.** `.date-time-picker-tooltip` is a sibling of the button, always in
the DOM, `hidden` at rest, holding the button's `Label` text. It is shown
while the pointer is over the button or over the tooltip itself
(hoverable) and while the button has keyboard focus; `Escape` dismisses
it without moving focus, wherever focus is inside the picker while the tooltip is visible (until the pointer or focus re-enters); it is
never shown while the dialog is open. It is purely visual: the text
duplicates the button's `aria-label`, so it is deliberately **not**
linked with `aria-describedby` (that would announce the name twice).
Position and appearance are consumer/theme CSS, via the `hidden`
attribute. Keyboard-versus-pointer focus is the one Blazor deviation —
see the deviations section.

Identical class hooks, `data-*` attributes and ARIA to the canonical DOM
contract. The one addition is `id="{rootId}"` on the root `<div>` — a
Blazor-only implementation detail needed for the outside-dismissal
mechanism (§9) and not part of the class-hook contract consumers style
against.

- **Vetoed days are `aria-disabled`, never the `disabled` attribute.** A
  `disabled` button refuses focus, so arrowing across a blocked week goes
  silent for a screen reader while the visible focus stays behind — and
  the "exactly one tabbable day" invariant breaks the moment the cursor
  lands on one. `aria-disabled` keeps the day focusable and announced as
  unavailable; activation is refused in `SelectDayAsync`. This is the
  ARIA APG guidance for composite-widget items. **CSS note:** `:disabled`
  selectors on `.date-time-picker-day` stop matching — target
  `[data-disabled]` or `[aria-disabled="true"]`.
- **The status region exists before it has content.** A live region that
  appears at the same moment as its message is routinely not announced at
  all, so with `Labels.Invalid` supplied the `role="status"` span is
  always in the DOM and empty while the field is valid. While invalid,
  the field points at it via `aria-errormessage` and its id is appended
  to the field's `aria-describedby` after the consumer's `DescribedBy`.
- **Instructions are the dialog's first child** and the target of its
  `aria-describedby`, so a screen reader speaks them once when the dialog
  takes focus. Visible by default; a consumer wanting them
  screen-reader-only hides them with their own CSS.

### 4.4 Public surface

Component `DateTimePicker` in namespace `LilyDesignSystem.Blazor.Helpers`,
plus `DateTimeMode`, `CivilDate`, `CivilTime`, `DateTimeShortcut`,
`DateTimePickerLabels`, `DateTimePickerContext`.

Blazor has no module barrel, so the Svelte package's re-exports become
`public static` members on `DateTimePicker` itself:

| Svelte export                       | Blazor equivalent                                  |
| ----------------------------------- | -------------------------------------------------- |
| `CALENDAR`                          | `DateTimePicker.Calendar`                          |
| `addDays` / `addMonths`             | `DateTimePicker.AddDays` / `AddMonths`             |
| `parseIsoDate` / `formatIsoDate`    | `DateTimePicker.ParseIsoDate` / `FormatIsoDate`    |
| `toEpochDay` / `fromEpochDay`       | `DateTimePicker.ToEpochDay` / `FromEpochDay`       |
| `weekdayOf` / `isoWeek`             | `DateTimePicker.WeekdayOf` / `IsoWeek`             |
| `daysInMonth`                       | `DateTimePicker.DaysInMonth`                       |
| `parseIsoTime` / `formatIsoTime`    | `DateTimePicker.ParseIsoTime` / `FormatIsoTime`    |
| `splitValue` / `joinValue`          | `DateTimePicker.SplitValue` / `JoinValue`          |
| `withinRange`                       | `DateTimePicker.WithinRange`                       |
| `monthMatrix`                       | `DateTimePicker.MonthMatrix`                       |
| `firstDayOfWeekFor`                 | `DateTimePicker.FirstDayOfWeekFor`                 |
| `monthNames`                        | `DateTimePicker.MonthNames`                        |
| `numericFieldOrder`                 | `DateTimePicker.NumericFieldOrder`                 |
| `parseDateInput` / `parseTimeInput` | `DateTimePicker.ParseDateInput` / `ParseTimeInput` |
| `nextDateTimePickerId`              | `DateTimePicker.NextDateTimePickerId`              |

Internal, visible to the test project via `InternalsVisibleTo`:
`NowProvider` (the testable-clock seam, replacing `vi.useFakeTimers()`),
and the
focus-assertion seams `FieldReferenceId` / `TriggerReferenceId` /
`DayReferenceId(iso)` — bUnit has no live `document.activeElement`, so
the §7.49–§7.55 tests compare these ids against the `FocusAsync` interop
targets bUnit records.

The arithmetic is exported deliberately, for the same reason as the
canonical spec: a consumer wiring `Min`, `Max`, `Shortcuts` or
`IsDateDisabled` is doing date maths too, and the alternative is that they
reach for a zoned `DateTime` and reintroduce the local-midnight bug §3
exists to prevent.

## 5. Behaviour

Sections 5.1 (Value), 5.2 (Opening), 5.3 (Committing and discarding), 5.4
(Typed input), 5.5 (Range and vetoes) are **behaviourally identical** to
the canonical Svelte spec — read it for the authoritative prose. The
Blazor implementation asserts every one of these clauses in §7 below,
under the same numbering.

For §5.5: a move that would leave the `Min`/`Max` window lands on the
limit, for every key and step button, and `Labels.RangeLimit(limit, date)`
is put in the dialog's `role="status"` line (`.date-time-picker-limit`),
which is emptied by the next move that stays inside. Until 2026-12-18 an
arrow key was refused out there while `Page Up` / `Page Down` and the month
and year buttons ignored the limits, so one page past `Max` left every
arrow key dead (tasks.md P97-T1).

### 5.6 Locale resolution

| Thing                   | Source                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------ |
| Month and weekday names | `DateTimeFormatInfo.GetMonthName` / `GetAbbreviatedMonthName` / `GetDayName` / `GetAbbreviatedDayName` |
| First day of week       | `DateTimeFormatInfo.FirstDayOfWeek`, else Monday                                                       |
| Numeric field order     | Letter order (`d` / `M` / `y`) in `DateTimeFormatInfo.ShortDatePattern`                                |
| 12- vs 24-hour clock    | Presence of `h` in `DateTimeFormatInfo.ShortTimePattern`                                               |
| AM / PM names           | `DateTimeFormatInfo.AMDesignator` / `PMDesignator`                                                     |
| Calendar                | Always Gregorian: `Gregorian(locale)` clones the culture and sets `GregorianCalendar` (P17-T1)         |
| Native digits           | `NormalizeDigits`: every `UnicodeCategory.DecimalDigitNumber` rune by `Rune.GetNumericValue` (P17-T2)  |

Every one of these is overridable by parameter. An unresolvable `Locale`
tag (`CultureNotFoundException`) falls back to `CultureInfo.InvariantCulture`
and Monday — the .NET analogue of the Svelte canonical's `Intl` try/catch
fallback, which exists there because `getWeekInfo` is missing from some SSR
runtimes; here it exists because a consumer can pass any string.

### 5.7 SSR / prerender

No `IJSRuntime` calls happen outside `OnAfterRenderAsync`. The markup
renders with the consumer-supplied `Value`, the dialog `hidden`.
`CultureInfo` formatting is used during render and needs no interop.

`_today` (the "is this cell today?" comparison) is deliberately left empty
until the first client-side `OnAfterRenderAsync`, exactly mirroring the
canonical Svelte `$effect`: reading the clock during prerender could differ
from the client's own render and produce a hydration mismatch (Blazor's
analogue: a static-SSR render diverging from the interactive render that
replaces it). Instance ids come from a monotonic `Interlocked.Increment`
counter — never `Guid.NewGuid()` or a clock read — so server and client
renders agree.

### 5.8 Header step buttons

The header carries four **pairs** of step buttons, coarse to fine, with
the live period label in the middle: year, month, week, day. Year and
month move the grid (which month is shown; the pending selection is
untouched). Week and day move the **pending day** itself by ±7 / ±1
civil days and page the grid only when the new day leaves the shown
month; a step past `Min`/`Max` lands on the limit (§5.5), a step onto a vetoed day
moves the cursor but not the pending selection, and a step never
commits. All eight are header-button-only — there is no keyboard path
onto `ShiftDays`, so it never needs to move focus, unlike `ShiftMonth`
which is shared with the grid's `PageUp`/`PageDown`. A button that can go
no further (the limit's month is on screen, or the cursor is on the limit)
is `aria-disabled="true"`, never `disabled`, so it keeps focus; pressing it
moves nothing and repeats the limit.

### 5.8.1 Month and year selects

Opt-in through their labels, `Labels.Month` and `Labels.Year` (2026-12-18, tasks.md P97-T6). Each is a native
`<select>` with a visible label, in a `.date-time-picker-month-year` row between the header and the grid, so a date years away
is two choices and not many presses. They move the grid as the month and year buttons do: the cursor is carried along, the
pending selection is untouched, and focus stays on the select.

- The months are those of the year on screen in `CalendarId`, so a Hebrew leap year has thirteen; a month wholly outside
  `Min` and `Max` is a `disabled` option.
- The years run from `Min`'s to `Max`'s. Where one is not given, the list goes 100 years that way from the year on screen.
- Another year keeps the month of the same name, or the month in the same place when that year has none of that name, and stops
  on `Min` or `Max` (§5.5).
- For a date a person knows by heart, such as a date of birth, typing it is still quicker: use the text field, or `date-field`.
- Blazor only: the names are .NET's. Where .NET has none for a calendar in a culture, the selects show numbers, as the period
  heading does. The years also stop where .NET's calendar does (Umm al-Qura holds 1900 to 2077).

### 5.9 Time zone

An opt-in native `<select>` of IANA zones, gated on `Labels.TimeZone`
exactly as the clear button is gated on `Labels.Clear`. It sits before
the grid so the zone is chosen before the instant.

- The list is `TimeZoneInfo.GetSystemTimeZones()` by default — never a
  bundled table, the rule month and weekday names already follow. .NET's
  ids are not IANA ids on Windows, so each is converted via
  `TimeZoneInfo.TryConvertWindowsIdToIanaId`; one that fails to convert
  is skipped rather than surfaced under a wrong id. `TimeZones` narrows
  the list; `TimeZoneLabels` changes what a zone displays as.
- `TimeZone` is written directly, the same idiom `CommitAsync` already
  uses for `Value` — not a controlled/uncontrolled split, since Blazor
  parameters are plain settable properties. It rides its own hidden
  input, `{Name}-time-zone`, and is reflected as `data-time-zone` on the
  root (absent while empty). `TimeZoneChanged` fires once per applied
  change.
- The picker's **value contract is unchanged** — a zone is metadata
  about _where_ the civil time applies, not part of it; converting to
  an instant is the consumer's job, and `OnChange`/`ValueChanged` never
  fire for a zone change.
- No zone is selected unless the consumer sets one.

### 5.10 Form reset — Blazor deviation

The other seven ports restore the initial value when their `<form>` is reset (see the Svelte spec §5.10). This port
does not: a Blazor component cannot hear a form's `reset` event without a JavaScript module calling back into .NET,
which this package does not ship, and Blazor forms reset through their model (`EditForm` and a fresh model object), not
through the browser's `form.reset()`. Reset the bound value instead.

## 6. Accessibility

### 6.1 Roles and properties

Identical to the canonical spec §6.1. Follows the **WAI-ARIA APG Date
Picker Dialog** pattern.

### 6.2 Keyboard contract

Identical key table to the canonical spec §6.2 — including `Escape` on
the text field, which discards a pending typed edit (restoring the
committed display and clearing `aria-invalid`) and is a no-op when
nothing is pending — with two implementation differences:

- Grid-navigation keys (`Arrow*`, `Home`, `End`, `PageUp`, `PageDown`,
  `Enter`, `Space`) are handled by an ordinary Razor `@onkeydown` handler
  and are **not** `preventDefault`ed, because Blazor cannot apply
  `preventDefault` conditionally per key from a declarative attribute.
  This is the same, already-precedented tradeoff `SharePicker`'s
  `docs/accessibility.md` documents for its own arrow keys: the browser's
  default scroll may also fire alongside the grid's own navigation.
  `Escape` and `Tab` need no such tradeoff — see §9.
- The field's `Escape` cannot stop propagation conditionally either
  (`@onkeydown:stopPropagation` is a static, per-render declaration), so
  a surrounding consumer dialog may also observe the keystroke — see §9.

Paging the view carries the cursor with it, clamped into the new month;
_focus_ follows the cursor only for grid-originated paging (`PageUp` /
`PageDown`), because the cell it sat on no longer exists. Paging from
the header buttons leaves focus on the header button, so "next month"
can be activated repeatedly without being yanked into the grid. Closing
the dialog returns focus to the element that opened it — the trigger
button after a click, the text field after `Alt`+`ArrowDown` — per the
APG dialog pattern; click-outside closes without moving focus.

### 6.3 Internationalisation

`Label` and every entry of `Labels` pass through verbatim. No user-facing
string is hardcoded — including AM/PM, which comes from
`DateTimeFormatInfo.AMDesignator` / `PMDesignator`.

### 6.4 Accessibility tradeoffs

Stated plainly in [`../docs/accessibility.md`](../docs/accessibility.md),
which also carries the Blazor-specific costs from §9.

## 7. Testing acceptance criteria

`DateTimePickerTests.cs` asserts every clause below, one `[Fact]` (or
`[Theory]`) per clause, named `Section_7_N_...` for fast cross-referencing
— the same convention as every other helper in this catalog. The clause
numbers are identical to the canonical Svelte suite's, so the two files
can be read side by side.

### Pure arithmetic (mirrors §3, §4.4)

| Clause | Test asserts                                                                                     |
| ------ | ------------------------------------------------------------------------------------------------ |
| §7.1   | `ParseIsoDate` rejects impossible dates (`2026-02-31`) and accepts real ones.                    |
| §7.1   | `DaysInMonth` handles leap years (2024-02 → 29, 2100-02 → 28).                                   |
| §7.2   | `AddDays` crosses month and year boundaries, forwards and backwards.                             |
| §7.2   | `AddMonths` clamps rather than rolling over (2026-01-31 + 1 → 2026-02-28).                       |
| §7.2   | `AddMonths` with a negative delta crosses the year boundary correctly.                           |
| §7.3   | `WeekdayOf` returns 0 for Sunday.                                                                |
| §7.3   | `IsoWeek` matches the ISO-8601 definition on the known-hard cases.                               |
| §7.4   | `ToEpochDay` / `FromEpochDay` round-trip.                                                        |
| §7.5   | `SplitValue` / `JoinValue` round-trip per mode, and refuse a half datetime.                      |
| §7.6   | `MonthMatrix` always returns 6 × 7 and starts on `firstDayOfWeek`.                               |
| §7.7   | `FirstDayOfWeekFor` gives Monday for en-GB, Sunday for en-US, Monday for an unknown tag.         |
| §7.8   | `ParseDateInput` reads ISO, locale-ordered numerics (en-GB vs en-US differ), and written months. |
| §7.8   | `ParseDateInput` returns null for junk and for impossible dates.                                 |
| §7.9   | `ParseTimeInput` reads `9:30`, `0930`, `9.30`, `1:30pm`, and rejects `25:00`.                    |

### Markup contract (mirrors §4.3)

| Clause | Test asserts                                                                                                                             |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| §7.10  | Renders the trigger with `aria-haspopup="dialog"`, `aria-expanded="false"`, and `aria-controls` pointing at the `role="dialog"` element. |
| §7.10  | The glyph renders inside `.date-time-picker-icon` with `aria-hidden="true"`.                                                             |
| §7.11  | `aria-label` names **both** the trigger and the dialog.                                                                                  |
| §7.12  | The hidden input carries `name` and the ISO value; the visible field carries the formatted display.                                      |
| §7.13  | The dialog is `hidden` until the trigger is activated.                                                                                   |
| §7.14  | The grid renders 6 rows × 7 day cells, with `data-outside` on adjacent-month days.                                                       |
| §7.15  | Exactly one day carries `tabindex="0"`.                                                                                                  |
| §7.16  | Extra attributes spread onto the root; `data-mode` reflects `Mode`.                                                                      |
| §7.17  | Today carries `data-today` and `aria-current="date"`.                                                                                    |

### Selection and commit (mirrors §5.3)

| Clause | Test asserts                                                                    |
| ------ | ------------------------------------------------------------------------------- |
| §7.18  | Clicking a day in `Date` mode commits, fires `OnChange`, and closes.            |
| §7.19  | With `ConfirmOnSelect=false`, clicking a day does **not** commit; Confirm does. |
| §7.20  | Cancel closes without changing `Value`.                                         |
| §7.21  | `Escape` closes without changing `Value`.                                       |
| §7.22  | The clear button renders only when `Labels.Clear` is set, and commits `""`.     |
| §7.23  | `OnChange` does not fire when the committed value is unchanged.                 |

### Keyboard (mirrors §6.2)

| Clause | Test asserts                                                            |
| ------ | ----------------------------------------------------------------------- |
| §7.24  | Arrow keys move the cursor by a day and by a week.                      |
| §7.25  | `Home` / `End` reach the ends of the week, respecting `FirstDayOfWeek`. |
| §7.26  | `PageUp` / `PageDown` page the month; `Shift` pages the year.           |
| §7.27  | `Enter` on the grid selects the cursor's day.                           |
| §7.28  | `Alt` + `Arrow Down` on the field opens the dialog.                     |

### Range, vetoes, shortcuts (mirrors §5.5)

| Clause | Test asserts                                                                                               |
| ------ | ---------------------------------------------------------------------------------------------------------- |
| §7.29  | Days outside `Min`/`Max` render `aria-disabled="true"` + `data-disabled` — never the `disabled` attribute. |
| §7.30  | `IsDateDisabled` marks individual days `aria-disabled`.                                                    |
| §7.31  | Clicking a vetoed day does not commit.                                                                     |
| §7.32  | A shortcut moves the pending selection and fires `OnShortcut`.                                             |
| §7.33  | A shortcut resolving to a blocked date does nothing.                                                       |

### Typed input (mirrors §5.4)

| Clause | Test asserts                                                                              |
| ------ | ----------------------------------------------------------------------------------------- |
| §7.34  | Typing an ISO date and blurring commits it.                                               |
| §7.35  | Typing a locale-ordered numeric date commits the right day.                               |
| §7.36  | Unparseable text sets `aria-invalid` and fires `OnInvalidInput` without changing `Value`. |
| §7.37  | Text parsing to an out-of-range date is rejected the same way.                            |
| §7.38  | Clearing the field commits `""`.                                                          |
| §7.39  | A `ParseInput` parameter overrides the built-in parser.                                   |

### Time and datetime (mirrors §5.1)

| Clause | Test asserts                                                          |
| ------ | --------------------------------------------------------------------- |
| §7.40  | `Time` mode renders hour and minute selects and no grid.              |
| §7.41  | `MinuteStep` controls the minute options.                             |
| §7.42  | `DateTime` mode renders both the grid and the time selects.           |
| §7.43  | `DateTime` does not commit a date with no time.                       |
| §7.44  | `Hour12` renders a meridiem select whose labels come from the locale. |

### Locale (mirrors §5.6)

| Clause | Test asserts                                                                                                                                                                                                                                                                                                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §7.45  | Weekday headings start on Monday for en-GB and Sunday for en-US.                                                                                                                                                                                                                                                                                                                                  |
| §7.46  | `FirstDayOfWeek` overrides the locale.                                                                                                                                                                                                                                                                                                                                                            |
| §7.47  | Month names and day `aria-label`s follow `Locale`.                                                                                                                                                                                                                                                                                                                                                |
| §7.48  | `ShowWeekNumbers` renders a week column with ISO week numbers.                                                                                                                                                                                                                                                                                                                                    |
| §7.90  | The heading and day labels are Gregorian in every locale (the grid is Gregorian), so `fa-IR`, `th-TH`, `ja-JP` and `ar-SA` name the month the grid shows (`Gregorian(locale)`).                                                                                                                                                                                                                   |
| §7.91  | Typed dates accept native digits (Arabic-Indic, Persian, Devanagari, Bengali, Thai, ...), via `NormalizeDigits`.                                                                                                                                                                                                                                                                                  |
| §7.92  | Typed times accept native digits and the locale's own day-period words (`AMDesignator` / `PMDesignator`), as well as `am`/`pm`.                                                                                                                                                                                                                                                                   |
| §7.93  | In a right-to-left layout the grid's ArrowLeft and ArrowRight swap (`LogicalKey`). Direction: a `dir` attribute passed to the component, else the culture's `TextInfo.IsRightToLeft` (no JS interop, so an ancestor's `dir` is not seen).                                                                                                                                                         |
| §7.94  | `disabled` also disables both hidden inputs (the date and `{name}-time-zone`), so a disabled picker submits nothing; `readonly` still submits (P72-T3).                                                                                                                                                                                                                                           |
| §7.95  | A rejected typed edit (an impossible or out-of-range day) sets the field's custom validity (`labels.invalid`, else the rejected text), so the form will not submit the last committed date behind it; Escape, a correction and a form reset clear it (P72-T1).                                                                                                                                    |
| §7.96  | Typed years are checked as written: `2e3` and a five-digit year are rejected, `0099` is the year 99, only a two-digit year pivots at 70, and every date it commits passes the ISO parser (P72-T5).                                                                                                                                                                                                |
| §7.97  | The field reads back its own display text in every locale: after the separated forms, `parseDisplayDate` takes the locale's literals, month names (short, long and genitive) and field order from the display format itself, so `Dec 07, 2026` (en-US), `2026年12月07日` and `07 дек. 2026 г.` parse; a round trip over the 64 label-pack locales and the edit to `Dec 08, 2026` commit (P72-T6). |
| §7.98  | Datetime text is split by `parseDateTimeInput`: each split at a run of spaces or a `T` between digits is tried from the right and both halves must parse, so `2026-12-07 4:30 PM`, `2026-12-07T16:30` and `Dec 07, 2026, 4:30 PM` commit; `12:00 AM` is midnight and `12:00 PM` noon; a 12-hour marker with an hour outside 1 to 12 (`13:00 PM`) is rejected (P72-T7).                            |
| §7.99  | A key past `Min` or `Max` lands on the limit, announces it, and the next key still moves; also with a value outside the limits and in another `CalendarId` (P97-T1).                                                                                                                                                                                                                              |
| §7.100 | A step button at its limit is `aria-disabled`, keeps focus, moves nothing and repeats the limit; a year step stops at the limit (P97-T1).                                                                                                                                                                                                                                                         |
| §7.101 | `Today` sets the marked day, the opening month and the base of the shortcuts (P97-T2).                                                                                                                                                                                                                                                                                                            |
| §7.102 | `FirstDayOfWeek` 7 and 0 draw the same grid, starting on Sunday (P97-T4).                                                                                                                                                                                                                                                                                                                         |
| §7.103 | `Labels.WeekNumber` names each week cell, and the row's Thursday decides the number, whatever day the week starts on (P97-T5).                                                                                                                                                                                                                                                                    |
| §7.104 | The month and year selects render only with their labels, show the month on screen, go straight to another month or year, keep focus and choose no day (P97-T6).                                                                                                                                                                                                                                  |
| §7.105 | The selects stay within `Min` and `Max`: only those years, months outside them disabled, and a year that would pass a limit lands on it (P97-T6).                                                                                                                                                                                                                                                 |
| §7.106 | The selects follow `CalendarId`: thirteen months in a Hebrew leap year, and a leap month finds its place in another year (P97-T6).                                                                                                                                                                                                                                                                |
| §7.107 | Focus moving from one control to another inside the picker does not close the dialog; focus leaving the picker does (P97-T10).                                                                                                                                                                                                                                                                    |
| §7.109 | Tab and Shift+Tab go to the next control and round the ends, passing one that cannot take focus, whatever the browser would skip (P97-T12).                                                                                                                                                                                                                                                       |
| §7.110 | A form gets what the field says: a date as it is typed, before blur; nothing, neither date nor zone, while the text is refused, even from a form that skips native validation (P98-T2).                                                                                                                                                                                                           |
| §7.111 | Confirm never commits a day the limits or the veto refuse, also when they changed after it was chosen; it is then `aria-disabled` and the dialog stays open. With no selectable day none is pending, and a limit more than a year away is the day offered (P98-T3).                                                                                                                               |
| §7.112 | Keys pressed while an input method composes are left to it: Enter commits nothing and Escape discards nothing (P98-T12).                                                                                                                                                                                                                                                                          |

### Assistive technology (mirrors §4.3, §5.3, §5.4, §6.2)

Focus in these clauses is asserted through the `FocusAsync` interop
invocations bUnit records (which element the component asked the browser
to focus), because bUnit has no live `document.activeElement` — see the
harness note at the top of `DateTimePickerTests.cs`.

| Clause | Test asserts                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §7.49  | The cursor lands on a vetoed day with a real focus request; the day is `aria-disabled`, still tabbable, refuses `Enter`, and the cursor can continue past it.                                                                                                                                                                                                                                                    |
| §7.50  | `Escape` in the field discards the pending edit, restores the committed display, clears `aria-invalid`, and commits nothing.                                                                                                                                                                                                                                                                                     |
| §7.51  | `Labels.Invalid` renders an empty `role="status"` region that fills on refusal, wired via `aria-errormessage` and appended to `aria-describedby`; absent without the label.                                                                                                                                                                                                                                      |
| §7.52  | Closing requests focus on the field when opened by `Alt`+`ArrowDown`, and on the button when opened by click.                                                                                                                                                                                                                                                                                                    |
| §7.53  | Paging from a header button makes no focus request (the user stays on the button) while the cursor carries; paging from the grid requests focus on the carried cursor.                                                                                                                                                                                                                                           |
| §7.54  | `Labels.Instructions` renders keyboard help referenced by the dialog's `aria-describedby`; absent without the label.                                                                                                                                                                                                                                                                                             |
| §7.55  | Clicking the text field while the dialog is open closes it without committing and without a focus request.                                                                                                                                                                                                                                                                                                       |
| §7.56  | The header renders eight step buttons in coarse-to-fine order around the period label, each named only by its label.                                                                                                                                                                                                                                                                                             |
| §7.57  | Day steps move the pending day ±1 civil day, keep the grid on the shown month, make no focus request, and commit nothing until Confirm.                                                                                                                                                                                                                                                                          |
| §7.58  | Week steps move the pending day ±7 civil days and page the grid only when leaving the shown month.                                                                                                                                                                                                                                                                                                               |
| §7.59  | A step past `Min`/`Max` lands on the limit; a step onto a vetoed day moves the cursor but not the pending selection.                                                                                                                                                                                                                                                                                             |
| §7.60  | The time-zone select renders only with `Labels.TimeZone`, is labelled by it, lists the runtime's zones after an empty option by default, sits before the grid, and starts with no zone.                                                                                                                                                                                                                          |
| §7.61  | Choosing a zone updates `{Name}-time-zone`, `data-time-zone`, and `TimeZoneChanged` once; `TimeZones`/`TimeZoneLabels` are honoured; the value and `OnChange` are untouched.                                                                                                                                                                                                                                     |
| §7.62  | The component renders a `<div class="date-time-picker-tooltip" role="tooltip">` as a sibling right after the icon button (the calendar trigger, not the text field), always in the DOM, `hidden` at rest, with an `id` and text equal to the button's `Label`; the button carries no `aria-describedby`.                                                                                                         |
| §7.63  | Pointer over the button shows the tooltip; leaving hides it.                                                                                                                                                                                                                                                                                                                                                     |
| §7.64  | The tooltip stays visible while the pointer is over the tooltip itself (hoverable); leaving it hides it.                                                                                                                                                                                                                                                                                                         |
| §7.65  | Keyboard focus on the button shows the tooltip and blur hides it; a focus immediately preceded by a `mousedown` on the button (pointer-induced focus) does not show it, and the mark is consumed so the next focus is a keyboard focus (Blazor stand-in for `:focus-visible` — §9).                                                                                                                              |
| §7.66  | `Escape` on the button dismisses a visible tooltip without moving focus (no focus request); re-entering the button with the pointer shows it again.                                                                                                                                                                                                                                                              |
| §7.67  | The tooltip is never shown while the dialog is open, whether by hover or focus.                                                                                                                                                                                                                                                                                                                                  |
| §7.68  | While the tooltip is visible, `Escape` pressed anywhere inside the picker root dismisses it (pointer hover with focus on another child of the root; no focus request, default not prevented). Blazor deviation (no JS interop, so no document-level listener): Escape with focus entirely outside the root is not handled. Escape while the tooltip is hidden is a no-op and does not pre-dismiss the next show. |

## 8. DHCW feature parity

Identical to the canonical Svelte spec §8 — this port carries the same
feature set forward unchanged.

## 9. Blazor deviations from the canonical Svelte implementation

Stored ISO dates and times use ASCII digits. The typed-input parsers normalize native digits first (§7.91–§7.92).

- **Year range.** Blazor accepts years 0001 through 9999, the range of `DateOnly`.
  `ParseIsoDate` returns `null` for year 0000 before looking up the month length.
- **The Tab focus trap is genuine JS, not a Razor handler.** Whether Tab's
  default action should be prevented depends on `document.activeElement`
  at the instant of the keypress — knowable only synchronously in the
  browser, and Blazor's `@onkeydown:preventDefault` is a static, per-render
  declaration that cannot vary per key or per condition. `DateTimePicker`
  installs one small keydown listener directly on the dialog element (via
  `trapFocus` in `DateTimePicker.razor.js`, once per dialog) that
  moves every Tab, as the canonical Svelte `onDialogKeydown` does, because
  Safari's Tab skips buttons and passed the last one without stopping there
  (tasks.md P97-T12). It needs no callback into .NET, because it only ever
  moves focus, never application state. This is the one non-negotiable piece of real
  browser-side behaviour this port could not get from Razor alone.
- **Grid-navigation keys are not `preventDefault`ed**, for the reason in
  §6.2: Blazor cannot conditionally prevent default per key. Arrow keys
  may also scroll the page behind the grid. Already-precedented by
  `SharePicker`'s identical, documented tradeoff.
- **Outside-dismissal is a root `focusout`, not a document click**, as in
  `SharePicker` and `TextSizePicker` (no document-level click listener ships
  with this package). `focusout` also fires when focus moves from one control
  to another _inside_ the root, and Blazor's `FocusEventArgs` does not say
  where focus went. So the handler asks the browser, once the move is over,
  whether the root still contains `document.activeElement`, and closes only
  when it does not. Until 2026-12-18 it closed on every `focusout` it had not
  caused itself, so in Chromium and Firefox `Tab` from a day, or a press on
  the hour select, shut the dialog (tasks.md P97-T10). bUnit has no focus
  model, so that was found in a browser; §7.107 pins the decision.
- **Mousedown's default is suppressed on the grid, header, shortcuts, and
  footer** (`@onmousedown:preventDefault="true"`, the same idiom
  `SharePicker`'s list uses), so focus stays where it was when one of their
  buttons is pressed. It is deliberately **not** applied to the selects:
  suppressing a `<select>`'s own mousedown default prevents it opening by
  click in most browsers.
- **Civil dates are `DateOnly` / `TimeOnly`**, not a hand-rolled
  UTC-epoch-day type. The epoch-day helpers (`ToEpochDay` / `FromEpochDay`)
  are kept as pure functions for API-surface parity (§4.4) but are thin
  wrappers over `DateOnly.DayNumber`.
- **Locale resolution uses `CultureInfo` / `DateTimeFormatInfo` / `ISOWeek`**
  in place of `Intl`. Concretely: `AddMonths`'s clamping behaviour is
  `DateOnly.AddMonths`'s own documented behaviour, not hand-rolled;
  `IsoWeek` is `System.Globalization.ISOWeek.GetWeekOfYear`; first day of
  week is `DateTimeFormatInfo.FirstDayOfWeek` (whose enum values already
  agree with the 0=Sunday…6=Saturday encoding, so no remapping is needed);
  numeric field order is read from the letter order in
  `ShortDatePattern`; 12-hour-clock detection is the presence of `h` in
  `ShortTimePattern`.
- **`NowProvider` replaces `vi.useFakeTimers()`.** An `internal static
Func<DateTime>` seam, swapped by the test project via
  `InternalsVisibleTo`, gives deterministic "today" without a DI-scoped
  clock abstraction.
- **`value` is `Value` + `ValueChanged`** (the two-way-binding convention,
  enabling `@bind-Value`) **and `OnChange`** fires in addition, matching
  the task contract's explicit port of the Svelte `onChange` callback.
  Both fire together whenever the committed value actually changes.
- **`onShortcut(id, isoDate)` becomes `OnShortcut` of
  `EventCallback<(string Id, string IsoDate)>`**, because `EventCallback<T>`
  is single-argument; a value tuple is the idiomatic C# equivalent of two
  positional arguments.
- **`children` is `ChildContent`**, typed
  `RenderFragment<DateTimePickerContext>`.
- **`class` is `CssClass`** (C# keyword), **`readonly` is `ReadOnly`**
  (also reads as a keyword to a human, though not reserved as a property
  name) — PascalCase throughout, per catalog convention.
- **Root gets an extra `id`** not present in the Svelte DOM contract,
  needed only to scope the Tab-trap's `document.getElementById` lookup.
  Not a class-hook consumers style against.
- **Focus-return tracks the open path, not `document.activeElement`.**
  The canonical implementation records the active element at open time
  and refocuses it on close. Blazor cannot read the active element
  without interop, so the two open paths record which one ran
  (`_openerIsField`): the trigger's click handler and the field's
  `Alt`+`ArrowDown` handler are the only two ways in, so the outcome is
  identical.
- **Header vs. grid paging is decided by code path, not by focus
  position.** The canonical `shiftMonth` refocuses the cursor only when
  `document.activeElement` is inside the grid. For the same no-interop
  reason, this port refocuses only for grid-originated paging
  (`PageUp`/`PageDown` in the grid's keydown handler) and never for
  header-button clicks. One observable difference in a real browser: the
  header buttons suppress their mousedown default, so when focus is
  sitting in the grid and the user clicks a header button, focus stays
  on the (position-reused) grid cell rather than being re-pointed at the
  carried cursor — the canonical would refocus the cursor there. Focus
  is never lost either way.
- **The field's `Escape` cannot stop propagation.** The canonical
  implementation calls `stopPropagation()` when discarding a pending
  edit, so a surrounding consumer dialog does not also close on a
  text-editing keystroke. `@onkeydown:stopPropagation` is a static,
  per-render declaration that would swallow every key the consumer might
  legitimately observe, so this port discards the edit but lets the
  keystroke propagate.
- **Click-on-the-field dismissal is an explicit field `click` handler,
  not a document-level click listener.** The general "click anything
  outside" dismissal is the root-`focusout` deviation above; the
  component's own text field is _inside_ the root, so it gets its own
  handler to honour the aria-modal contract (§5.3): a click on the field
  while the dialog is open closes it, committing nothing and moving no
  focus. The trigger button keeps its exemption — its own handler
  toggles.
- **Day-button `ElementReference`s are keyed by grid position, not by
  date.** Blazor invokes an element-reference capture only when the
  element is first created, and the grid's 42 buttons are reused across
  month paging — a date-keyed map would go stale on the first page and
  the cursor-focus call would silently target nothing. The button at a
  given position is the same DOM element for the life of the component,
  so position-keyed references stay correct. Purely an implementation
  detail; no markup difference.
- **Tooltip keyboard focus has no `:focus-visible`.** The canonical Svelte
  `date-time-picker` asks the browser `button.matches(":focus-visible")`; Blazor
  cannot without JS interop, and this package ships none for the tooltip.
  Instead the button's `@onfocus` shows the tooltip unless a `@onmousedown`
  on the same button immediately preceded it (pointer focus), a mark that
  the focus, any button keydown, or blur consumes. Consequences: a
  programmatic refocus of the button after the popup closes (e.g. after
  a pointer pick) counts as keyboard focus and shows the tooltip until blur,
  and focus arriving by Tab after a pointer interaction elsewhere is
  correctly keyboard focus. Hover, Escape-dismissal and the never-while-open
  rule are identical to the canonical behaviour. Each tooltip event is a
  Blazor event callback (a server round trip under Blazor Server).
- **No document-level Escape listener.** The canonical picker listens for `Escape` on the
  document while the tooltip is visible, so a hover-shown tooltip dismisses with focus anywhere. Blazor
  cannot add one without JS interop, which this package does not use for the tooltip. Instead
  `@onkeydown` on the root wrapper and on the tooltip dismisses it (keydown from any focused child
  bubbles to the root). **Not supported:** Escape pressed while hovering with focus entirely outside
  the picker. The handler never moves focus and never prevents default.

## 10. Tracking

- Package directory: `lily-design-system-blazor-date-time-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-blazor-helpers/`)
- Assembly / NuGet id: `LilyDesignSystem.Blazor.DateTimePicker`
- Spec version: 0.1.0
- Created: 2026-07-28
- License: MIT OR Apache-2.0 OR GPL-2.0-only OR GPL-3.0-only OR BSD-3-Clause OR OGL-UK-3.0 OR CC-BY-SA-4.0 OR CECILL-B
  (or contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;

## Known limitations

- **Week numbers are ISO 8601 only.** `ShowWeekNumbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (the week heading label) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.

---

Lily™ and Lily Design System™ are trademarks.
