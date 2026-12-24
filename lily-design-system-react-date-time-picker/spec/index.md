# DateTimePicker — Specification

Single source of truth for the `@lilydesignsystem/react-date-time-picker`
React helper. This file drives implementation, testing, and documentation:
anything not in this spec is out of scope; anything in this spec must be
exercised by a test.

The canonical cross-framework contract is the Svelte helper's
[`spec/index.md`](../../lily-design-system-svelte-date-time-picker/spec/index.md).
Per `AGENTS/helpers.md`, Svelte wins where the catalogs disagree; this
file mirrors its §-numbering exactly so the two test suites line up
clause for clause. The only differences are §4 (the API, restated in
React's terms) and the React-specifics called out in §5.4 and §9.

Sibling files:

- `DateTimePicker.tsx` — the implementation
- `DateTimePicker.test.tsx` — vitest spec exercising every clause in §7
- `index.ts` — re-export barrel
- `index.md` — user-facing readme

---

## 1. Goal

Give a React 19 application a drop-in, headless control for collecting a
**date**, a **time**, or **both**, that:

1. Renders a text field plus an icon button that opens a WAI-ARIA APG
   **Date Picker Dialog**: a month grid with a full keyboard contract.
2. Is **locale-correct by construction** — month names, weekday names,
   first day of week, numeric field order, 12- vs 24-hour clock and
   day-period names all come from `Intl`, never from a baked-in table.
3. Accepts **typed input** as well as pointer and keyboard selection.
4. Constrains selection with `min`, `max`, and an arbitrary
   `isDateDisabled` predicate.
5. Ships zero CSS — the consumer styles every visual aspect via the
   `date-time-picker` class hooks.

### 1.1 Relationship to the DHCW date picker

This helper implements everything in the Digital Health and Care Wales
`nhsw-date-picker` (see
[the NHSW component library](https://github.com/dhcw-digital-health-and-care-wales/nhsw-component-library)),
which is the closest published prior art in the NHS space and the reason
the canonical Svelte helper exists. Feature parity is in §8, the
deliberate departures in §9 — both inherited unchanged from the Svelte
spec, since this port changes idiom, not behaviour.

## 2. Non-goals

- **Time zones.** The value is a civil date and/or wall-clock time with no
  zone attached.
- **Seconds, or sub-minute precision.** Consumers needing it should use
  `parseInput` / `formatValue` and a text field.
- **Ranges.** A start/end pair is two of these bound together plus a
  cross-field validity rule — a different component.
- **Recurrence.** "Every second Tuesday" is a different problem entirely.
- **Persistence.** Unlike the three preference helpers, this does not
  write to `localStorage`: a date in a form is _data_, not a preference.
- **Relative-date parsing** ("tomorrow", "next Friday"). Locale-dependent
  and ambiguous.
- **Shipped positioning CSS** for the dialog. The package stays headless.

## 3. Architectural decisions

Inherited from the canonical Svelte helper; nothing here is
framework-specific:

- **Civil dates, never local-midnight `Date`.** `new Date(2026, 2, 1)` is
  an _instant_ at local midnight; in a zone whose DST transition falls at
  midnight it can resolve to the previous day. All arithmetic goes
  through UTC epoch days.
- **ISO 8601 is the value contract.** `YYYY-MM-DD`, `HH:MM`, or
  `YYYY-MM-DDTHH:MM`.
- **Pending state is separate from `value`.** Selection inside the dialog
  writes to internal pending state; only Confirm (or a day click in
  `confirmOnSelect` mode) writes to the committed value. Without this
  split, Cancel and Escape have nothing to revert to.
- **A real focus trap, because `aria-modal="true"` is a promise.** The
  browser does not enforce it.
- **Labels arrive as one object.** Ten user-facing strings as ten flat
  props is a call site nobody can read.
- **Fixed six-row grid.** A grid sized to its month is four to six rows,
  so the footer moves as the user pages.
- **No dependencies beyond `react`.** No date library. `Intl` and
  epoch-day arithmetic cover everything in scope.

### 3.1 React-specific addition: explicit commit overrides

One genuine logic difference from the Svelte original, forced by React's
state model rather than chosen for style. In Svelte, assigning to a
`$state` variable (`pendingDate = isoDate;`) takes effect immediately, so
a day click can update the pending date and then read it back in the same
function call. In React, `setPendingDate(isoDate)` does not update
`pendingDate` until the next render — a handler that calls it and then
immediately reads `pendingDate` still sees the _previous_ render's value.

`commit()` and `applyShortcut()` therefore take explicit `dateOverride` /
target-date parameters for the value about to be committed, rather than
trusting component state that has not re-rendered yet. This is invisible
to a consumer and does not change the public contract; it is called out
here because it is exactly the kind of "helpful simplification" a future
edit might undo, reintroducing a one-render-stale commit.

## 4. Public API

### 4.1 Props

| Prop               | Type                                   | Required | Default                              | Purpose                                                                                                                                      |
| ------------------ | -------------------------------------- | -------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`            | `string`                               | yes      | —                                    | Accessible name for **both** the trigger button and the dialog.                                                                              |
| `labels`           | `DateTimePickerLabels`                 | yes      | —                                    | Every other user-facing string. See §4.2.                                                                                                    |
| `mode`             | `"date" \| "time" \| "datetime"`       | no       | `"date"`                             | What to collect.                                                                                                                             |
| `value`            | `string`                               | no       | `""`                                 | ISO value. Supply with `onChange` to control it; omit and the component manages its own copy.                                                |
| `locale`           | `string`                               | no       | runtime default                      | BCP 47 tag driving all formatting.                                                                                                           |
| `min`              | `string`                               | no       | —                                    | Earliest selectable date, ISO.                                                                                                               |
| `max`              | `string`                               | no       | —                                    | Latest selectable date, ISO.                                                                                                                 |
| `isDateDisabled`   | `(isoDate: string) => boolean`         | no       | —                                    | Veto individual dates.                                                                                                                       |
| `today`            | `string`                               | no       | the device's date                    | Today's ISO date: the marked day, the month an empty picker opens on, the base of the shortcuts.                                             |
| `firstDayOfWeek`   | `number`                               | no       | from `locale`                        | 0 or 7 = Sunday, 1 = Monday … 6 = Saturday.                                                                                                  |
| `minuteStep`       | `number`                               | no       | `1`                                  | Granularity of the minute select.                                                                                                            |
| `hour12`           | `boolean`                              | no       | from `locale`                        | 12-hour clock.                                                                                                                               |
| `showWeekNumbers`  | `boolean`                              | no       | `false`                              | Render an ISO-8601 week column. ISO 8601 only; see Known limitations.                                                                        |
| `shortcuts`        | `DateTimeShortcut[]`                   | no       | `[]`                                 | Quick-pick buttons.                                                                                                                          |
| `confirmOnSelect`  | `boolean`                              | no       | `mode === "date"`                    | Commit and close on day click.                                                                                                               |
| `name`             | `string`                               | no       | `"date-time"`                        | `name` of the hidden input.                                                                                                                  |
| `timeZone`         | `string`                               | no       | `""`                                 | Selected IANA zone, or `""` for none. Supply with `onTimeZoneChange` to control it. Rides `{name}-time-zone` and `data-time-zone`. See §5.9. |
| `timeZones`        | `string[]`                             | no       | `Intl.supportedValuesOf("timeZone")` | Zones offered by the select.                                                                                                                 |
| `timeZoneLabels`   | `Record<string, string>`               | no       | `{}`                                 | Display text per zone id; unlisted zones show their id.                                                                                      |
| `onTimeZoneChange` | `(timeZone: string) => void`           | no       | —                                    | Fires once per applied zone change.                                                                                                          |
| `inputId`          | `string`                               | no       | generated                            | `id` of the text field, for a consumer `<label htmlFor>`.                                                                                    |
| `describedBy`      | `string`                               | no       | —                                    | Forwarded as `aria-describedby`.                                                                                                             |
| `placeholder`      | `string`                               | no       | —                                    | Placeholder for the text field.                                                                                                              |
| `disabled`         | `boolean`                              | no       | `false`                              | Disable the whole control.                                                                                                                   |
| `readonly`         | `boolean`                              | no       | `false`                              | Show the value, refuse edits.                                                                                                                |
| `required`         | `boolean`                              | no       | `false`                              | Mark the field required.                                                                                                                     |
| `formatValue`      | `(value: string) => string`            | no       | Intl                                 | Override field rendering.                                                                                                                    |
| `parseInput`       | `(text: string) => string \| null`     | no       | §5.4                                 | Override typed-text parsing.                                                                                                                 |
| `children`         | `(args: ChildArgs) => React.ReactNode` | no       | the calendar glyph                   | **Replaces the glyph inside the button.**                                                                                                    |
| `onChange`         | `(value: string) => void`              | no       | —                                    | Fires after a value is committed.                                                                                                            |
| `onShortcut`       | `(id, isoDate) => void`                | no       | —                                    | Fires when a shortcut is used.                                                                                                               |
| `onInvalidInput`   | `(text: string) => void`               | no       | —                                    | Fires when typed text will not parse.                                                                                                        |
| `className`        | `string`                               | no       | `""`                                 | Extra CSS class on the root `<div>`.                                                                                                         |
| `...restProps`     | any HTML attributes                    | no       | —                                    | Spread onto the root `<div>`.                                                                                                                |

`Props` extends `Omit<React.HTMLAttributes<HTMLDivElement>, "children" |
"onChange">`. Both are omitted because the helper redefines them:
`children` is a render prop rather than a node, and `onChange` reports a
committed ISO string rather than being the DOM's `ChangeEvent` handler.

**Controlled or uncontrolled**, matching this catalog's `ThemePicker` /
`LocalePicker` convention (the React idiom for the Svelte original's
`value = $bindable("")`): passing `value` makes the component controlled
— the consumer owns it and must supply `onChange` to see it change;
omitting `value` lets the component manage an internal copy, still
reported via `onChange`.

### 4.2 `DateTimePickerLabels`

```ts
type DateTimePickerLabels = {
  previousYear: string; // required — names an always-rendered button
  previousMonth: string; // required
  previousWeek: string; // required
  previousDay: string; // required
  nextDay: string; // required
  nextWeek: string; // required
  nextMonth: string; // required
  nextYear: string; // required
  confirm: string; // required
  cancel: string; // required
  hour?: string; // required when mode includes a time
  minute?: string; // required when mode includes a time
  meridiem?: string; // required when hour12 resolves true
  week?: string; // required when showWeekNumbers
  weekNumber?: (week: number) => string; // a week cell's accessible name, e.g. "Week 12"
  rangeLimit?: (limit: "min" | "max", date: string) => string; // shown and announced when a move reaches a limit
  month?: string; // the month select's label; the select renders only when supplied
  year?: string; // the year select's label; the select renders only when supplied
  clear?: string; // the clear button renders only when supplied
  timeZone?: string; // the time-zone select renders only when supplied
  invalid?: string; // the invalid-input live region renders only when supplied
  instructions?: string; // dialog keyboard help, described-by the dialog when supplied
};
```

The optional entries gate optional UI, exactly as `share-picker`'s
`copyLabel` gates its copy item: a control whose accessible name we
invented in English is the defect this package exists to avoid, so the
component would rather not render a control than name it for you.
`invalid` and `instructions` follow the same rule for announcements:
without `invalid`, refusing typed text flips `aria-invalid` but announces
nothing; without `instructions`, the dialog carries no keyboard help.
Supplying both is strongly recommended.

### 4.3 DOM contract

```html
<div
  class="date-time-picker {className}"
  data-mode="date"
  ...restProps
>
  <input
    type="hidden"
    name="{name}"
    value="{value}"
  />
  <!-- Only when labels.timeZone: the zone's own form participation. -->
  <input
    type="hidden"
    name="{name}-time-zone"
    value="{timeZone}"
  />

  <div class="date-time-picker-field">
    <input
      class="date-time-picker-input"
      id="{fieldId}"
      type="text"
      autocomplete="off"
      value="{display}"
      aria-invalid="true|absent"
      aria-errormessage="{statusId} while invalid, when labels.invalid"
    />
    <button
      type="button"
      class="date-time-picker-button"
      aria-label="{label}"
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
      {label}
    </div>
  </div>

  <!-- Only when labels.invalid: always present, empty while valid. -->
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
    aria-label="{label}"
    tabindex="-1"
    hidden
    aria-describedby="{instructionsId} when labels.instructions"
  >
    <!-- Only when labels.instructions: keyboard help, spoken on open. -->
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

    <!-- Only when labels.timeZone. Before the grid: the zone is chosen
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
        <!-- … one per zone in `timeZones`, default Intl.supportedValuesOf("timeZone") … -->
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

**Tooltip.** `.date-time-picker-tooltip` is a sibling of the button (for `date-time-picker`, of the calendar trigger), always in the DOM, `hidden` at rest, holding the button's `label` text. It is shown while the pointer is over the button or over the tooltip itself (hoverable) and while the button has keyboard focus (`:focus-visible`, falling back to shown where unsupported); `Escape` dismisses it without moving focus, wherever focus is while the tooltip is visible (a `document`-level `keydown` listener, present only while it is shown, so hover alone suffices; WCAG 1.4.13) (until the pointer enters or focus leaves and returns); it is never shown while the dialog is open. It is purely visual: the text duplicates the button's `aria-label`, so it is deliberately **not** linked with `aria-describedby`. Position and appearance are consumer/theme CSS, via the `hidden` attribute. State lives in a small `usePickerTooltip` hook inside the component file; the added `.date-time-picker-tooltip` element is the only new API.

Identical to the Svelte contract, save for JSX spellings
(`className`/`htmlFor` instead of `class`/`for` in the source, though the
rendered DOM attributes are `class` / `for` either way).

- **Root** is a `<div>` carrying `date-time-picker` plus the consumer's
  `className`, and `data-mode` so CSS can branch without a second hook.
  Rest-props spread onto it.
- **Hidden input** preserves form participation and carries `name`. The
  visible text field deliberately has no `name`.
- **`data-*` on days** (`data-outside`, `data-today`, `data-selected`,
  `data-disabled`) is for consumer CSS; the ARIA equivalent
  (`aria-current`, `aria-selected` on the cell, `aria-disabled`) is what
  assistive technology reads. Both are present because they address
  different audiences — per the Lily headless rule on `data-*` vs ARIA.
- **Vetoed days are `aria-disabled`, never the `disabled` attribute.** A
  `disabled` button refuses focus, so arrowing across a blocked week goes
  silent for a screen reader while the visible focus stays behind — and
  the "exactly one tabbable day" invariant breaks the moment the cursor
  lands on one. `aria-disabled` keeps the day focusable and announced as
  unavailable; activation is refused in the handler. This is the ARIA APG
  guidance for composite-widget items.
- **`abbr` on weekday headers** carries the full weekday name.
- **The glyph** is U+1F4C5 CALENDAR + U+FE0E, exported as `CALENDAR`, and
  is `aria-hidden`. `children` replaces the glyph, not the dialog.
- The package ships zero CSS. **The dialog needs positioning CSS from the
  consumer.**

### 4.4 Re-exports

`index.ts` re-exports the component, all civil-date helpers
(`addDays`, `addMonths`, `parseIsoDate`, `formatIsoDate`, `toEpochDay`,
`fromEpochDay`, `weekdayOf`, `isoWeek`, `daysInMonth`, `parseIsoTime`,
`formatIsoTime`, `splitValue`, `joinValue`, `withinRange`, `monthMatrix`,
`firstDayOfWeekFor`, `monthNames`, `numericFieldOrder`, `parseDateInput`,
`parseTimeInput`, `pad`, `nextDateTimePickerId`), the `CALENDAR` constant,
and every public type.

`nextDateTimePickerId()` ships for parity with the canonical Svelte
helper and for consumers labelling a control from outside the component
tree. The component itself mints ids with React's `useId()`, which is
hydration-safe in a way a module-level counter cannot be.

## 5. Behaviour

### 5.1 Value

`value` is ISO and mode-shaped: `YYYY-MM-DD` for `"date"`, `HH:MM` for
`"time"`, `YYYY-MM-DDTHH:MM` for `"datetime"`. A malformed or
mode-mismatched value is treated as empty rather than repaired.

An incomplete `"datetime"` — a date with no time, or the reverse — is
never committed. Half a timestamp is not a smaller truth; it is a
different one.

### 5.2 Opening

On open the component samples today (or takes the `today` prop), seeds the pending date from the
committed value (or the nearest selectable day to today, a limit more than a year away
included; none when no day can be chosen), seeds the
pending time from the committed time (or now, snapped down to
`minuteStep`), points the view at that month, and moves focus to the grid
cursor — or, in `"time"` mode, to the first control in the dialog.

### 5.3 Committing and discarding

| Action                                    | Effect                                                                                                                                                                                                                                 |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click a day, `confirmOnSelect` true       | Commit and close.                                                                                                                                                                                                                      |
| Click a day, `confirmOnSelect` false      | Update the pending selection only.                                                                                                                                                                                                     |
| Confirm button                            | Commit the pending selection and close.                                                                                                                                                                                                |
| Cancel button                             | Close. `value` untouched.                                                                                                                                                                                                              |
| `Escape`                                  | Close. `value` untouched.                                                                                                                                                                                                              |
| Clear button (when `labels.clear` is set) | Set `value` to `""`, fire `onChange("")`, close.                                                                                                                                                                                       |
| Click outside the dialog                  | Close without committing. This includes the component's own text field: the dialog claims `aria-modal="true"`, and a modal that stays open while the user edits behind it is telling assistive technology one thing and doing another. |

Closing returns focus to whichever element opened the dialog — the
trigger button after a click, the **text field** after `Alt` + `Arrow
Down` — per the APG dialog pattern. Click-outside closes without moving
focus, since the user has already put it somewhere.

`onChange` fires only when the committed value actually differs from the
previous one.

Confirm commits only a day that can be chosen now. When the limits or the veto refuse the pending day, which may be since
it was chosen, or when no day can be chosen, the button is `aria-disabled` and does nothing; it keeps focus. The value
already committed is not refused: confirming it closes the dialog (P98-T3).

### 5.4 Typed input

Typed text is held as pending display text and resolved on blur or
`Enter`. Resolution tries, in order:

1. `parseInput(text)` if the consumer supplied one — their parser wins
   outright.
2. ISO `YYYY-MM-DD`.
3. A numeric form whose field order follows the locale, so `03/04/2026` is
   3 April in `en-GB` and 4 March in `en-US` — which is what each user
   means. Separators may be `/`, `.`, `-`, or whitespace.
4. A form containing a written month, matched case- and
   diacritic-insensitively against the locale's own long and short month
   names, with a three-character prefix match.

Only a year written with two digits pivots at 70 (`69` → 2069, `70` → 1970); `0099` is the year 99 as written. Each number is checked as written before it is read: digits only, a day or month of at most two, a year of at most four, so `2e3` and `20260` are rejected (P72-T5).

Text that will not parse, **or that parses to a date outside `min`/`max`
or vetoed by `isDateDisabled`**, leaves the text in place, sets
`aria-invalid="true"`, and fires `onInvalidInput`. It is never silently
snapped to a nearby legal date the user did not type. When
`labels.invalid` is supplied, the refusal is also _announced_: the
`role="status"` region fills with the message, and the field points at it
via `aria-errormessage` plus `aria-describedby` (appended after the
consumer's `describedBy`). Without an announcement, a screen-reader user
who has already tabbed away never learns their date was refused.

`Escape` in the field discards a pending edit: the committed value
returns to display and the invalid state clears, without committing
anything — the same contract Escape has inside the dialog. The keystroke
does not propagate, so a surrounding dialog stays open. When no edit is
pending the key is untouched.

Clearing the field to empty commits `""`.

A form gets what the field says. While text is being typed the hidden input already holds the date it reads as, so a form
sent from the keyboard or by script does not send the old one. While the text is refused both hidden inputs are disabled
and the field fails native validation, so a form that skips validation (`novalidate`) sends no date rather than the last
committed one (P98-T2).

A key pressed while an input method composes belongs to it: Enter confirms its characters and Escape drops them, and the
picker does nothing (P98-T12).

`"time"` mode accepts `9:30`, `09:30`, `0930`, `9.30`, and a trailing
`am`/`pm`.

### 5.5 Range and vetoes

`min` / `max` are inclusive. A day outside them, or vetoed by
`isDateDisabled`, renders `aria-disabled="true"` (plus `data-disabled`
for CSS) and refuses activation — never the `disabled` attribute, per
§4.3. The keyboard cursor may still land on a vetoed day inside the
range, with real focus and a screen-reader announcement — so arrowing
across a blocked week works. A move that would leave the `min`/`max`
window lands on the limit instead, for every key and step button, and
`labels.rangeLimit(limit, date)` is put in the dialog's
`role="status"` line (`.date-time-picker-limit`), which is emptied by the
next move that stays inside (tasks.md P97-T1). A committed value outside the
limits still opens on its own month; the first move goes to the nearest limit.

A shortcut resolving to a blocked date does nothing, rather than landing
near it.

### 5.6 Locale resolution

| Thing                   | Source                                                                |
| ----------------------- | --------------------------------------------------------------------- |
| Month and weekday names | `Intl.DateTimeFormat`                                                 |
| First day of week       | `Intl.Locale.prototype.getWeekInfo`, else a region table, else Monday |
| Numeric field order     | `Intl.DateTimeFormat.formatToParts`                                   |
| 12- vs 24-hour clock    | presence of a `dayPeriod` part                                        |
| AM / PM names           | the `dayPeriod` part's value                                          |

Every one of these is overridable by prop.

### 5.7 SSR

No effects run and no DOM is touched during server rendering. The markup
renders with the consumer-supplied `value`, the dialog `hidden`. `Intl` is
used during render and is present in every supported server runtime.

Instance ids come from React's `useId()`, which is stable across server
and client render — never `Math.random()` or `Date.now()`, which would
differ between the two and break hydration. Under the Next.js App Router,
mark the importing module `"use client"` — the control is interactive.

### 5.8 Header step buttons

The header carries four **pairs** of step buttons, coarse to fine, with
the live period label in the middle: year, month, week, day. They are
two different kinds of control:

- **Year and month move the grid.** Which month is shown changes; the
  cursor is carried into it, clamped to the new month's length; the
  pending selection is untouched.
- **Week and day move the pending day.** The cursor steps ±7 / ±1 civil
  days (epoch-day arithmetic, never local-midnight `Date`), the pending
  selection follows it, and the grid pages only when the new day leaves
  the shown month. A step past `min`/`max` lands on the limit (§5.5). A step
  onto a vetoed day moves the cursor (vetoed days are reachable, as with
  the arrow keys) but leaves the pending selection where it was. A step
  never commits, even under `confirmOnSelect`.

A button that can go no further (the limit's month is on screen, or the
cursor is on the limit) is `aria-disabled="true"`, never `disabled`, so it
keeps focus; pressing it moves nothing.

All eight keep focus on the button that was pressed, and all eight
announce through the single `aria-live="polite"` period label.

### 5.8.1 Month and year selects

Opt-in through their labels, `labels.month` and `labels.year` (2026-12-18, tasks.md P97-T6). Each is a native
`<select>` with a visible label, in a `.date-time-picker-month-year` row between the header and the grid, so a date years away
is two choices and not many presses. They move the grid as the month and year buttons do: the cursor is carried along, the
pending selection is untouched, and focus stays on the select.

- The months are those of the year on screen in `calendar`, so a Hebrew leap year has thirteen; a month wholly outside
  `min` and `max` is a `disabled` option.
- The years run from `min`'s to `max`'s. Where one is not given, the list goes 100 years that way from the year on screen.
- Another year keeps the month of the same name, or the month in the same place when that year has none of that name, and stops
  on `min` or `max` (§5.5).
- For a date a person knows by heart, such as a date of birth, typing it is still quicker: use the text field, or `date-field`.

### 5.9 Time zone

An opt-in native `<select>` of IANA zones, gated on `labels.timeZone`
exactly as the clear button is gated on `labels.clear`. It sits before
the grid so the zone is chosen before the instant.

- The list is `Intl.supportedValuesOf("timeZone")` at render time (418
  zones on Node 26) — **never a bundled table**. `timeZones` narrows it;
  `timeZoneLabels` changes what a zone displays as. The call is guarded,
  so a runtime without it renders an empty select rather than throwing.
- The selected zone follows the same controlled/uncontrolled split as
  `value`: supplying `timeZone` makes it controlled and requires
  `onTimeZoneChange` to see it change. It rides its own hidden input,
  `{name}-time-zone`, and is reflected as `data-time-zone` on the root
  (absent while empty).
- The picker's **value contract is unchanged**. A zone is metadata about
  _where_ the civil time applies, not part of the civil time; converting
  to an instant is the consumer's job, and `onChange` never fires for a
  zone change.
- No zone is selected unless the consumer sets one.

### 5.10 Form reset

When the picker sits in a `<form>` and the form is reset, the picker restores the value (and time zone) it had when
first rendered — in the visible field, in the component, and in the hidden input the form submits — one tick after the
`reset` event, so the browser has reset the DOM first, and not at all when a listener cancelled the reset
(`preventDefault()`). `value` is controlled, so the restored value reaches the consumer through `onChange` (and `onTimeZoneChange`), exactly as a user's choice would. Before 2026-10-11 a reset left the typed date in place, because React keeps a controlled field's default in step with its value.

## 6. Accessibility

### 6.1 Roles and properties

| Element                          | Role / property                                                                                                                 | Source                             |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| trigger `<button>`               | `aria-label`, `aria-haspopup="dialog"`, `aria-expanded`, `aria-controls`                                                        | Component                          |
| glyph `<span>`                   | `aria-hidden="true"`                                                                                                            | Component                          |
| dialog `<div>`                   | `role="dialog"`, `aria-modal="true"`, `aria-label`, `aria-describedby` → instructions when `labels.instructions`                | Component                          |
| instructions `<p>`               | plain text, id target of the dialog's `aria-describedby`                                                                        | Consumer via `labels.instructions` |
| period `<span>`                  | `aria-live="polite"`                                                                                                            | Component                          |
| time-zone `<label>` / `<select>` | `htmlFor` → the select's id; the label's text is `labels.timeZone`                                                              | Component + consumer               |
| `<table>`                        | `role="grid"`, `aria-labelledby` → the period                                                                                   | Component                          |
| `<th scope="col">`               | `abbr` = full weekday name                                                                                                      | Intl                               |
| `<td>`                           | `role="gridcell"`, `aria-selected`                                                                                              | Component                          |
| day `<button>`                   | `aria-label` = full date, `aria-current="date"` on today, `aria-disabled="true"` on vetoed days (focusable, refuses activation) | Component + Intl                   |
| text `<input>`                   | `aria-invalid`, `aria-describedby`, `aria-errormessage` → the status region while invalid                                       | Component + consumer               |
| status `<span>`                  | `role="status"` live region, filled with `labels.invalid` while invalid                                                         | Consumer via `labels.invalid`      |

Follows the **WAI-ARIA APG Date Picker Dialog** pattern.

### 6.2 Keyboard contract

On the **text field**:

| Key                  | Action                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `Enter`              | Resolve the typed text.                                                                   |
| `Alt` + `Arrow Down` | Open the dialog — the platform convention, matching `<input type="date">`.                |
| `Escape`             | Discard a pending typed edit and show the committed value; no-op when nothing is pending. |

On the **grid**:

| Key                               | Action                                                             |
| --------------------------------- | ------------------------------------------------------------------ |
| `Arrow Left` / `Right`            | ∓ / ± one day.                                                     |
| `Arrow Up` / `Down`               | ∓ / ± one week.                                                    |
| `Home` / `End`                    | First / last day of the current week, respecting `firstDayOfWeek`. |
| `Page Up` / `Page Down`           | ∓ / ± one month.                                                   |
| `Shift` + `Page Up` / `Page Down` | ∓ / ± one year.                                                    |
| `Enter` / `Space`                 | Select the cursor's day.                                           |

Anywhere in the **dialog**:

| Key                 | Action                                    |
| ------------------- | ----------------------------------------- |
| `Escape`            | Close without committing.                 |
| `Tab` / `Shift+Tab` | Cycle within the dialog — the focus trap. |

The grid uses a roving `tabindex`: exactly one day is tabbable — an
invariant `aria-disabled` preserves and the `disabled` attribute would
break. Paging the view carries the cursor with it, clamped into the new
month; _focus_ follows the cursor only when it was already in the grid
(`Page Up` / `Page Down`), because the cell it sat on no longer exists.
Paging from the header buttons leaves focus on the header button, so
"next month" can be activated repeatedly without being yanked into the
grid. The cells are real focusable `<button>` elements — no
`aria-activedescendant` — matching `share-picker` rather than the three
listbox helpers.

Closing the dialog returns focus to the element that opened it — button
or text field — per §5.3.

### 6.3 Internationalisation

`label` and every entry of `labels` pass through verbatim. No user-facing
string is hardcoded — including AM/PM, which comes from the locale's own
`dayPeriod` names. `dir` inherits from the document.

### 6.4 Accessibility tradeoffs

Stated plainly in [`../docs/accessibility.md`](../docs/accessibility.md):

1. A hand-rolled grid has weaker assistive-technology support than
   `<input type="date">`, which is the right default for many services.
2. The trigger is icon-only, so its accessible name rests entirely on
   `aria-label`.
3. The glyph is a font-dependent character that may substitute.
4. Date entry is hard for users with cognitive disabilities regardless of
   implementation; the typed field exists partly so the calendar is never
   the only route.

## 7. Testing acceptance criteria

`DateTimePicker.test.tsx` asserts every clause below; each `test(...)`
title carries its clause number. 65 tests total, using vitest + jsdom +
`@testing-library/react`.

### Pure arithmetic (mirrors §3, §4.4)

| Clause | Test asserts                                                                                     |
| ------ | ------------------------------------------------------------------------------------------------ |
| §7.1   | `parseIsoDate` rejects impossible dates (`2026-02-31`) and accepts real ones.                    |
| §7.1   | `daysInMonth` handles leap years (2024-02 → 29, 2100-02 → 28).                                   |
| §7.2   | `addDays` crosses month and year boundaries, forwards and backwards.                             |
| §7.2   | `addMonths` clamps rather than rolling over (2026-01-31 + 1 → 2026-02-28).                       |
| §7.2   | `addMonths` with a negative delta crosses the year boundary correctly.                           |
| §7.3   | `weekdayOf` returns 0 for Sunday.                                                                |
| §7.3   | `isoWeek` matches the ISO-8601 definition on the known-hard cases (2026-01-01, 2021-01-03).      |
| §7.4   | `toEpochDay` / `fromEpochDay` round-trip.                                                        |
| §7.5   | `splitValue` / `joinValue` round-trip per mode, and refuse a half datetime.                      |
| §7.6   | `monthMatrix` always returns 6 × 7 and starts on `firstDayOfWeek`.                               |
| §7.7   | `firstDayOfWeekFor` gives Monday for en-GB, Sunday for en-US, Monday for an unknown tag.         |
| §7.8   | `parseDateInput` reads ISO, locale-ordered numerics (en-GB vs en-US differ), and written months. |
| §7.8   | `parseDateInput` returns null for junk and for impossible dates.                                 |
| §7.9   | `parseTimeInput` reads `9:30`, `0930`, `9.30`, `1:30pm`, and rejects `25:00`.                    |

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
| §7.16  | Extra attributes spread onto the root; `data-mode` reflects `mode`.                                                                      |
| §7.17  | Today carries `data-today` and `aria-current="date"`.                                                                                    |

### Selection and commit (mirrors §5.3)

| Clause | Test asserts                                                                      |
| ------ | --------------------------------------------------------------------------------- |
| §7.18  | Clicking a day in `"date"` mode commits, fires `onChange`, and closes.            |
| §7.19  | With `confirmOnSelect={false}`, clicking a day does **not** commit; Confirm does. |
| §7.20  | Cancel closes without changing `value`.                                           |
| §7.21  | `Escape` closes without changing `value`.                                         |
| §7.22  | The clear button renders only when `labels.clear` is set, and commits `""`.       |
| §7.23  | `onChange` does not fire when the committed value is unchanged.                   |

### Keyboard (mirrors §6.2)

| Clause | Test asserts                                                            |
| ------ | ----------------------------------------------------------------------- |
| §7.24  | Arrow keys move the cursor by a day and by a week.                      |
| §7.25  | `Home` / `End` reach the ends of the week, respecting `firstDayOfWeek`. |
| §7.26  | `Page Up` / `Page Down` page the month; `Shift` pages the year.         |
| §7.27  | `Enter` on the grid selects the cursor's day.                           |
| §7.28  | `Alt` + `Arrow Down` on the field opens the dialog.                     |

### Range, vetoes, shortcuts (mirrors §5.5)

| Clause | Test asserts                                                                                               |
| ------ | ---------------------------------------------------------------------------------------------------------- |
| §7.29  | Days outside `min`/`max` render `aria-disabled="true"` + `data-disabled` — never the `disabled` attribute. |
| §7.30  | `isDateDisabled` marks individual days `aria-disabled`.                                                    |
| §7.31  | Clicking a vetoed day does not commit.                                                                     |
| §7.32  | A shortcut moves the pending selection and fires `onShortcut`.                                             |
| §7.33  | A shortcut resolving to a blocked date does nothing.                                                       |

### Typed input (mirrors §5.4)

| Clause | Test asserts                                                                              |
| ------ | ----------------------------------------------------------------------------------------- |
| §7.34  | Typing an ISO date and blurring commits it.                                               |
| §7.35  | Typing a locale-ordered numeric date commits the right day.                               |
| §7.36  | Unparseable text sets `aria-invalid` and fires `onInvalidInput` without changing `value`. |
| §7.37  | Text parsing to an out-of-range date is rejected the same way.                            |
| §7.38  | Clearing the field commits `""`.                                                          |
| §7.39  | A `parseInput` prop overrides the built-in parser.                                        |

### Time and datetime (mirrors §5.1)

| Clause | Test asserts                                                          |
| ------ | --------------------------------------------------------------------- |
| §7.40  | `"time"` mode renders hour and minute selects and no grid.            |
| §7.41  | `minuteStep` controls the minute options.                             |
| §7.42  | `"datetime"` mode renders both the grid and the time selects.         |
| §7.43  | `"datetime"` does not commit a date with no time.                     |
| §7.44  | `hour12` renders a meridiem select whose labels come from the locale. |

### Locale (mirrors §5.6)

| Clause | Test asserts                                                                                                                                                                                                                                                                                                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §7.45  | Weekday headings start on Monday for en-GB and Sunday for en-US.                                                                                                                                                                                                                                                                                                                                  |
| §7.46  | `firstDayOfWeek` overrides the locale.                                                                                                                                                                                                                                                                                                                                                            |
| §7.47  | Month names and day `aria-label`s follow `locale`.                                                                                                                                                                                                                                                                                                                                                |
| §7.48  | `showWeekNumbers` renders a week column with ISO week numbers.                                                                                                                                                                                                                                                                                                                                    |
| §7.90  | The heading and day labels are Gregorian in every locale (the grid is Gregorian), so `fa-IR`, `th-TH` and Japanese-era locales name the month the grid shows.                                                                                                                                                                                                                                     |
| §7.91  | Typed dates accept native digits (Arabic-Indic, Persian, Devanagari, Bengali, Thai, ...), via `normalizeDigits`.                                                                                                                                                                                                                                                                                  |
| §7.92  | Typed times accept native digits and the locale's own day-period words, as well as `am`/`pm`.                                                                                                                                                                                                                                                                                                     |
| §7.93  | In a right-to-left layout the grid's ArrowLeft and ArrowRight swap (`logicalKey`).                                                                                                                                                                                                                                                                                                                |
| §7.94  | `disabled` also disables both hidden inputs (the date and `{name}-time-zone`), so a disabled picker submits nothing; `readonly` still submits (P72-T3).                                                                                                                                                                                                                                           |
| §7.95  | A rejected typed edit (an impossible or out-of-range day) sets the field's custom validity (`labels.invalid`, else the rejected text), so the form will not submit the last committed date behind it; Escape, a correction and a form reset clear it (P72-T1).                                                                                                                                    |
| §7.96  | Typed years are checked as written: `2e3` and a five-digit year are rejected, `0099` is the year 99, only a two-digit year pivots at 70, and every date it commits passes the ISO parser (P72-T5).                                                                                                                                                                                                |
| §7.97  | The field reads back its own display text in every locale: after the separated forms, `parseDisplayDate` takes the locale's literals, month names (short, long and genitive) and field order from the display format itself, so `Dec 07, 2026` (en-US), `2026年12月07日` and `07 дек. 2026 г.` parse; a round trip over the 64 label-pack locales and the edit to `Dec 08, 2026` commit (P72-T6). |
| §7.98  | Datetime text is split by `parseDateTimeInput`: each split at a run of spaces or a `T` between digits is tried from the right and both halves must parse, so `2026-12-07 4:30 PM`, `2026-12-07T16:30` and `Dec 07, 2026, 4:30 PM` commit; `12:00 AM` is midnight and `12:00 PM` noon; a 12-hour marker with an hour outside 1 to 12 (`13:00 PM`) is rejected (P72-T7).                            |
| §7.99  | A key past `min` or `max` lands on the limit, announces it, and the next key still moves; also with a value outside the limits and in another `calendar` (P97-T1).                                                                                                                                                                                                                                |
| §7.100 | A step button at its limit is `aria-disabled`, keeps focus and moves nothing; a year step stops at the limit; a key refused at the limit does not pull focus back into the grid later (P97-T1).                                                                                                                                                                                                   |
| §7.101 | `today` sets the marked day, the opening month and the base of the shortcuts (P97-T2).                                                                                                                                                                                                                                                                                                            |
| §7.102 | `firstDayOfWeek` 7 and 0 draw the same grid, starting on Sunday (P97-T4).                                                                                                                                                                                                                                                                                                                         |
| §7.103 | `labels.weekNumber` names each week cell, and the row's Thursday decides the number, whatever day the week starts on (P97-T5).                                                                                                                                                                                                                                                                    |
| §7.104 | The month and year selects render only with their labels, show the month on screen, go straight to another month or year, keep focus and choose no day (P97-T6).                                                                                                                                                                                                                                  |
| §7.105 | The selects stay within `min` and `max`: only those years, months outside them disabled, and a year that would pass a limit lands on it (P97-T6).                                                                                                                                                                                                                                                 |
| §7.106 | The selects follow `calendar`: thirteen months in a Hebrew leap year, and a leap month finds its place in another year (P97-T6).                                                                                                                                                                                                                                                                  |
| §7.109 | Tab and Shift+Tab go to the next control and round the ends, passing one that cannot take focus, whatever the browser would skip (P97-T12).                                                                                                                                                                                                                                                       |
| §7.110 | A form gets what the field says: a date as it is typed, before blur; nothing, neither date nor zone, while the text is refused, even from a form that skips native validation (P98-T2).                                                                                                                                                                                                           |
| §7.111 | Confirm never commits a day the limits or the veto refuse, also when they changed after it was chosen; it is then `aria-disabled` and the dialog stays open. With no selectable day none is pending, and a limit more than a year away is the day offered (P98-T3).                                                                                                                               |
| §7.112 | Keys pressed while an input method composes are left to it: Enter commits nothing and Escape discards nothing (P98-T12).                                                                                                                                                                                                                                                                          |

### Assistive technology (mirrors §4.3, §5.3, §5.4, §6.2)

| Clause | Test asserts                                                                                                                                                                            |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §7.49  | The cursor lands on a vetoed day with real focus; the day is `aria-disabled`, still tabbable, refuses `Enter`, and the cursor can continue past it.                                     |
| §7.50  | `Escape` in the field discards the pending edit, restores the committed display, clears `aria-invalid`, and commits nothing.                                                            |
| §7.51  | `labels.invalid` renders an empty `role="status"` region that fills on refusal, wired via `aria-errormessage` and appended to `aria-describedby`; absent without the label.             |
| §7.52  | Closing returns focus to the field when opened by `Alt`+`Arrow Down`, and to the button when opened by click.                                                                           |
| §7.53  | Paging from a header button keeps focus on that button while the cursor carries; paging from the grid moves focus with the cursor.                                                      |
| §7.54  | `labels.instructions` renders keyboard help referenced by the dialog's `aria-describedby`; absent without the label.                                                                    |
| §7.55  | Clicking the text field while the dialog is open closes it without committing.                                                                                                          |
| §7.56  | The header renders eight step buttons in coarse-to-fine order around the period label, each named only by its label.                                                                    |
| §7.57  | Day steps move the pending day ±1 civil day, keep the grid on the shown month, keep focus on the button, and commit nothing until Confirm.                                              |
| §7.58  | Week steps move the pending day ±7 civil days and page the grid only when leaving the shown month.                                                                                      |
| §7.59  | A step past `min`/`max` is refused; a step onto a vetoed day moves the cursor but not the pending selection.                                                                            |
| §7.60  | The time-zone select renders only with `labels.timeZone`, is labelled by it, lists the runtime's zones after an empty option by default, sits before the grid, and starts with no zone. |
| §7.61  | Choosing a zone updates `{name}-time-zone`, `data-time-zone`, and `onTimeZoneChange` once; `timeZones`/`timeZoneLabels` are honoured; the value and `onChange` are untouched.           |

### Tooltip

| Clause | Test asserts                                                                                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| §7.62  | Renders `.date-time-picker-tooltip` with `role="tooltip"` right after the button, holding `label`, `hidden` at rest, and the button carries no `aria-describedby`. |
| §7.63  | Pointer over the button shows it; leaving hides it.                                                                                                                |
| §7.64  | It stays visible while the pointer is over the tooltip itself.                                                                                                     |
| §7.65  | Keyboard focus on the button (`:focus-visible`) shows it; blur hides it; mouse-induced focus does not.                                                             |
| §7.66  | `Escape` on the button dismisses it without moving focus; re-entering shows it again.                                                                              |
| §7.67  | It is never shown while the dialog is open.                                                                                                                        |
| §7.68  | Pointer hover shows it with focus elsewhere; `Escape` pressed on `document.body` or another element dismisses it without moving focus.                             |
| §7.69  | The `document` `keydown` listener exists only while the tooltip is visible: added once, removed on hide and on unmount.                                            |

## 8. DHCW feature parity

Identical to the canonical Svelte spec §8 — behaviour, not idiom, so
nothing changes in the port. See the Svelte
[`spec/index.md` §8](../../lily-design-system-svelte-date-time-picker/spec/index.md#8-dhcw-feature-parity).

## 9. Deliberate departures from DHCW

Identical to the canonical Svelte spec §9, plus one addition specific to
this port:

12. **Explicit commit overrides (React only).** `commit()` and
    `applyShortcut()` take the date/time about to be committed as
    parameters rather than reading `pendingDate` / `pendingTime` state,
    because `setState` does not land until the next render. See §3.1.
    This has no DHCW analogue — it is a consequence of React's state
    model, not a behavioural difference a user could observe.

## 10. Out-of-scope (future, not implemented here)

Identical to the canonical Svelte spec §10:

- A month/year quick-jump.
- An inline (non-dialog) variant.
- Multi-month display for range selection.
- Ports to the remaining catalogs (Vue, Angular, Blazor, Nunjucks, HTML).

## 11. Tracking

- Package directory: `lily-design-system-react-date-time-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-react-helpers/`)
- Spec version: 0.1.0
- Created: 2026-07-28
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B (or
  contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;

## Known limitations

- **Week numbers are ISO 8601 only.** `showWeekNumbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (`labels.week`) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.

---

Lily™ and Lily Design System™ are trademarks.
