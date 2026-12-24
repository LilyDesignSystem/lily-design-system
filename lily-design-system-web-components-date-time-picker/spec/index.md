# `<lily-date-time-picker>` — Specification

Single source of truth for the `@lilydesignsystem/web-components-date-time-picker`
HTML helper. This file drives implementation, testing, and
documentation: anything not in this spec is out of scope; anything in
this spec must be exercised by a test.

Ported from the canonical Svelte helper
[`@lilydesignsystem/svelte-date-time-picker`](../../lily-design-system-svelte-date-time-picker/spec/index.md).
Per [`AGENTS/helpers.md`](../../AGENTS/helpers.md) the Svelte side
wins on behaviour; this file records the vanilla-custom-element idiom
and the places the API shape could not be carried over verbatim (§4.3
property-only members, §4.1 tri-state boolean attributes).

Sibling files:

- `date-time-picker.ts` — the implementation (custom-element class)
- `date-time-picker.test.ts` — vitest + jsdom spec exercising every clause in §7
- `index.ts` — barrel re-export + side-effectful registration
- `index.md` — user-facing guide
- `docs/accessibility.md` — tradeoffs, stated plainly

---

## 1. Goal

Give any HTML page a drop-in, headless control for collecting a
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

This helper carries forward everything the Svelte canonical documents in
its own §1.1 and §8–§9: feature parity with the Digital Health and Care
Wales `nhsw-date-picker`, and the same deliberate departures (no
hardcoded English, Monday is not assumed, a real focus trap, civil dates
not local-midnight `Date`, `min`/`max`/`isDateDisabled`, a fixed-height
grid, no `innerHTML` string building, SSR-safe ids, typed-input
round-tripping, a genuinely discarding Escape, and time support). See the
Svelte spec §8–§9 for the full table; nothing in that comparison changes
in this port.

## 2. Non-goals

Identical to the Svelte canonical's §2:

- **Time zones.** The value is a civil date and/or wall-clock time with
  no zone attached.
- **Seconds, or sub-minute precision.**
- **Ranges.** Use two of these plus a cross-field validity rule, or this
  catalog's `calendar-range-picker` when it exists.
- **Recurrence.**
- **Persistence.** Unlike the three preference helpers in this catalog
  (`theme-picker`, `locale-picker`, `text-size-picker`), this control
  does not write to `localStorage`, the same way `share-picker` does
  not: a date in a form is _data_, not a preference.
- **Relative-date parsing** ("tomorrow", "next Friday"). Use `shortcuts`.
- **Shipped positioning CSS** for the dialog. The package stays headless.

## 3. Architectural decisions

Carried forward from the Svelte canonical, unchanged by the port:

- **Civil dates, never local-midnight `Date`.** All arithmetic goes
  through UTC epoch days. See the Svelte spec §3 for the full argument;
  it applies verbatim here since the arithmetic functions are a
  line-for-line port.
- **ISO 8601 is the value contract.** `YYYY-MM-DD`, `HH:MM`, or
  `YYYY-MM-DDTHH:MM`.
- **Pending state is separate from the committed `value`.** Selection
  inside the dialog writes to private `#pendingDate` / `#pendingTime`
  fields; only Confirm (or a day click in `confirmOnSelect` mode) writes
  to `value`.
- **A real focus trap.** `aria-modal="true"` is a promise the browser
  does not enforce.
- **Labels arrive as one object**, and — new to this port — **that
  object is property-only**. See §4.3.
- **Fixed six-row grid.**
- **No dependencies beyond the DOM.** No date library, no framework
  runtime. `Intl` and epoch-day arithmetic cover everything in scope.

Two decisions are specific to this port:

- **The `#render()` / `#syncState()` split**, following this catalog's
  `share-picker` precedent (see §5.7). This is the mechanism that
  replaces Svelte's fine-grained reactivity: a vanilla custom element has
  no signal graph, so the component must decide by hand which prop
  changes justify tearing down and rebuilding the DOM (and therefore
  closing the dialog) versus which can be satisfied by writing an
  attribute or a text node in place. Getting this split wrong either
  destroys focus on every navigation keystroke or leaves stale markup
  after a structural change; §5.7 states the exact bucketing this
  package uses and why.
- **A fixed 42-button grid, reused across months.** The six-row, seven
  column grid of day `<button>` elements is created once, in `#render()`,
  and never recreated for as long as `mode`/`showWeekNumbers` stay the
  same. Paging the month, moving the roving-tabindex cursor, and
  selecting a day all update the same 42 buttons' attributes and text in
  `#syncState()` — this is what makes month-to-month navigation cheap and
  keeps the currently-focused button element from ever being replaced
  out from under the user's focus.

## 4. Public API

### 4.1 Observed attributes

| Attribute           | Type                             | Required | Default           | Purpose                                                                                              |
| ------------------- | -------------------------------- | -------- | ----------------- | ---------------------------------------------------------------------------------------------------- |
| `label`             | string                           | yes      | `""`              | Accessible name for **both** the trigger button and the dialog.                                      |
| `mode`              | `"date" \| "time" \| "datetime"` | no       | `"date"`          | What to collect. An unrecognised value falls back to `"date"`.                                       |
| `value`             | string                           | no       | `""`              | ISO value.                                                                                           |
| `locale`            | string                           | no       | runtime default   | BCP 47 tag driving all formatting.                                                                   |
| `min`               | string                           | no       | —                 | Earliest selectable date, ISO.                                                                       |
| `max`               | string                           | no       | —                 | Latest selectable date, ISO.                                                                         |
| `today`             | ISO date string                  | no       | the device's date | Today's date: the marked day, the month an empty picker opens on and the base of the shortcuts.      |
| `first-day-of-week` | number (`"0"`–`"7"`)             | no       | from `locale`     | 0 or 7 = Sunday, 1 = Monday … 6 = Saturday. Absent, empty, or out of range falls back to the locale. |
| `minute-step`       | number                           | no       | `1`               | Granularity of the minute select.                                                                    |
| `hour12`            | `"true" \| "false"`              | no       | from `locale`     | 12-hour clock. **Tri-state** — see below.                                                            |
| `show-week-numbers` | boolean (presence)               | no       | `false`           | Render an ISO-8601 week column. ISO 8601 only; see Known limitations.                                |
| `confirm-on-select` | `"true" \| "false"`              | no       | `mode === "date"` | Commit and close on day click. **Tri-state** — see below.                                            |
| `name`              | string                           | no       | `"date-time"`     | `name` of the hidden input.                                                                          |
| `time-zone`         | string                           | no       | `""`              | Selected IANA zone, or `""` for none. Rides `{name}-time-zone` and `data-time-zone`. See §5.9.       |
| `input-id`          | string                           | no       | generated         | `id` of the text field, for a consumer `<label for>`.                                                |
| `described-by`      | string                           | no       | —                 | Forwarded as `aria-describedby`.                                                                     |
| `placeholder`       | string                           | no       | —                 | Placeholder for the text field.                                                                      |
| `disabled`          | boolean (presence)               | no       | `false`           | Disable the whole control.                                                                           |
| `readonly`          | boolean (presence)               | no       | `false`           | Show the value, refuse edits.                                                                        |
| `required`          | boolean (presence)               | no       | `false`           | Mark the field required.                                                                             |
| `class`             | string                           | no       | `""`              | Extra CSS class on the rendered root `<div>`.                                                        |

**Tri-state booleans (`hour12`, `confirm-on-select`).** This catalog's
usual boolean-attribute convention — absent means `false`, present means
`true` (`theme-picker`'s `detect-from-system`, this package's own
`show-week-numbers`) — cannot express "absent means _compute a default_"
because the resolved default depends on `locale` or `mode`. So these two
read three states from the attribute: `"true"` and `"false"` are
explicit; anything else (including absence) falls through to the
locale/mode-derived default, exactly matching the Svelte prop's
`boolean | undefined` type where `undefined` means "let the component
decide". `disabled`, `readonly`, `required`, and `show-week-numbers` stay
ordinary presence-based booleans, because none of them has a
locale-dependent default to fall back to.

### 4.2 JS properties

Every attribute above has a mirrored camelCase property
(`label`, `mode`, `value`, `locale`, `min`, `max`, `firstDayOfWeek`,
`minuteStep`, `hour12`, `showWeekNumbers`, `confirmOnSelect`, `name`,
`inputId`, `describedBy`, `placeholder`, `disabled`, `readonly`,
`required`, `timeZone`). Writing the property writes the attribute (or removes it
for `undefined`); reading it reads the attribute, resolving the same
default the markup would.

Read-only: `open` (is the dialog open?), `dialogId` (id of the rendered
`role="dialog"` element), `fieldId` (id of the rendered text field,
same value as `inputId`).

No renamed prop is needed against the cross-framework table here —
unlike `share-picker`'s `title` → `share-title`, nothing in this
control's prop list collides with a global `HTMLElement` member or
reflected attribute. `name` is the one that looks likely to collide and
does not: `HTMLElement` has no `name` property (that only exists on
form-associated elements this class does not extend), so it is free to
mean exactly what the Svelte prop means — the `name` of the rendered
hidden input.

### 4.3 Property-only members

Six parts of the canonical API cannot be attributes:

| Member                                   | Type                                                                                             | Why it cannot be an attribute                                                                                                                                                                                                                                                 | Paired event     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `labels: DateTimePickerLabels`           | object, 10 required strings, the optional ones, and two functions, `weekNumber` and `rangeLimit` | See below.                                                                                                                                                                                                                                                                    | —                |
| `shortcuts: DateTimeShortcut[]`          | array of objects                                                                                 | Each entry mixes a string `label` with optional numeric `days`/`months` and an optional ISO `date`; no single attribute encoding covers the shape without ambiguity, and this catalog's usual "comma-separated string" convention only handles a flat array of plain strings. | `shortcut`       |
| `isDateDisabled`                         | `(isoDate: string) => boolean`                                                                   | Function.                                                                                                                                                                                                                                                                     | —                |
| `formatValue`                            | `(value: string) => string`                                                                      | Function.                                                                                                                                                                                                                                                                     | —                |
| `parseInput`                             | `(text: string) => string \| null`                                                               | Function.                                                                                                                                                                                                                                                                     | —                |
| `onChange`                               | `(value: string) => void`                                                                        | Function-valued callback.                                                                                                                                                                                                                                                     | `datetimechange` |
| `onShortcut`                             | `(id: string, isoDate: string) => void`                                                          | Function-valued callback.                                                                                                                                                                                                                                                     | `shortcut`       |
| `onInvalidInput`                         | `(text: string) => void`                                                                         | Function-valued callback.                                                                                                                                                                                                                                                     | `invalidinput`   |
| `timeZones: string[] \| undefined`       | array of IANA zone ids                                                                           | No single-string encoding fits an arbitrary-length list without a delimiter ambiguity, and this is set once at setup like `shortcuts`.                                                                                                                                        | —                |
| `timeZoneLabels: Record<string, string>` | object                                                                                           | Object-valued, same reasoning as `labels`.                                                                                                                                                                                                                                    | —                |
| `onTimeZoneChange`                       | `(timeZone: string) => void`                                                                     | Function-valued callback.                                                                                                                                                                                                                                                     | `timezonechange` |

**Why `labels` is property-only rather than a JSON attribute.** This
catalog does JSON-encode some object-valued attributes elsewhere
(`AGENTS.md` § Conventions documents the pattern). `labels` deliberately
does not follow that path, for the same reason `share-picker`'s
`targets` does not: it is grouped with the function-valued members
above because all of them arrive together, once, as the control's
setup — not as a value a server-rendered page is expected to encode
inline — and a JSON-attribute round-trip risks silently dropping an
optional key (`clear`, `week`, `meridiem`, `invalid`, `instructions`)
with no error, which is worse than refusing the encoding outright. `labels` also gates real UI
existence (the clear button, the week-number heading, the meridiem
select's label) exactly the way `share-picker`'s `copy-label` does, so
it participates in the same `#render()` rebuild path as the function
props, not the `#syncState()` path attributes use.

Every callback is paired with a bubbling, composed `CustomEvent`,
matching `theme-picker`'s `themechange` and `share-picker`'s `share` /
`copy` / `nativeshare`:

| Event            | Detail                            | Fires when                                                                               |
| ---------------- | --------------------------------- | ---------------------------------------------------------------------------------------- |
| `datetimechange` | `{ value: string }`               | A value is committed (Confirm, a committing day click, Clear, or a resolved typed edit). |
| `timezonechange` | `{ timeZone: string }`            | A zone is chosen from the time-zone select.                                              |
| `shortcut`       | `{ id: string; isoDate: string }` | A shortcut resolves to a selectable date.                                                |
| `invalidinput`   | `{ text: string }`                | Typed text will not parse, or parses outside `min`/`max`/`isDateDisabled`.               |

Ordering: callback first, then `dispatchEvent`. Both always fire when
the underlying action fires at all — the callback is a convenience, not
an alternative. `datetimechange` does **not** fire when the committed
value would be unchanged (§5.3), and `shortcut` does not fire when the
shortcut resolves to a blocked date (§5.5) — both match the Svelte
`onChange` / `onShortcut` firing rules exactly.

### 4.4 DOM contract

```html
<lily-date-time-picker
  label="Choose a date"
  mode="date"
  value="…"
>
  <div
    class="date-time-picker {class}"
    data-mode="date"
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
          «
        </button>
        <button
          class="date-time-picker-previous-month"
          aria-label="…"
        >
          ‹
        </button>
        <button
          class="date-time-picker-previous-week"
          aria-label="…"
        >
          ‹‹
        </button>
        <button
          class="date-time-picker-previous-day"
          aria-label="…"
        >
          ‹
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
          ›
        </button>
        <button
          class="date-time-picker-next-week"
          aria-label="…"
        >
          ››
        </button>
        <button
          class="date-time-picker-next-month"
          aria-label="…"
        >
          ›
        </button>
        <button
          class="date-time-picker-next-year"
          aria-label="…"
        >
          »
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
</lily-date-time-picker>
```

**Tooltip.** `.date-time-picker-tooltip` is a sibling right after the calendar trigger button (not the text field),
always in the DOM, `hidden` at rest, holding the button's `label` text. It
is shown while the pointer is over the button or over the tooltip itself
(hoverable) and while the button has keyboard focus (`:focus-visible`);
`Escape` dismisses it without moving focus, wherever focus is while it is
visible (a `document` listener, present only while visible, so a hover-only
tooltip dismisses too — WCAG 1.4.13) (until the
pointer or focus re-enters); it is never shown while the dialog is
open. It is purely visual: the text duplicates the button's `aria-label`,
so it is deliberately **not** linked with `aria-describedby` (that would
announce the name twice). Position and appearance are consumer/theme CSS,
via the `hidden` attribute. Pointer and focus listeners sit on the
`<lily-icon-button>` host (`mouseenter` fires on the host itself;
`focusin`/`focusout` bubble from the real button).

This is the same markup shape as the Svelte spec's §4.3, with the outer
custom element itself as one further wrapping layer (matching
`share-picker`'s `<lily-share-picker><div class="share-picker">…`), and with
`abbr`/`data-*`/ARIA semantics unchanged clause for clause. In
particular:

- The **hidden input** carries `name`; the visible text field
  deliberately has none, for the same reason as the Svelte original.
- **`data-*` on days** (`data-outside`, `data-today`, `data-selected`,
  `data-disabled`) is for consumer CSS; the ARIA equivalent
  (`aria-current`, `aria-selected` on the cell, `aria-disabled`) is what
  assistive technology reads.
- **Vetoed days are `aria-disabled`, never the `disabled` attribute.** A
  `disabled` button refuses focus, so arrowing across a blocked week
  goes silent for a screen reader while the visible focus stays behind —
  and the "exactly one tabbable day" invariant breaks the moment the
  cursor lands on one. `aria-disabled` keeps the day focusable and
  announced as unavailable; activation is refused in `#selectDay`. This
  is the ARIA APG guidance for composite-widget items.
- **The status region and the instructions paragraph render only when
  their label is supplied** (`labels.invalid`, `labels.instructions`) —
  the component never invents English. The status region is present but
  _empty_ while the field is valid, because a live region born with its
  message is routinely not announced at all; while invalid, the field
  points at it via `aria-errormessage` and appends its id to
  `aria-describedby`, after the consumer's `described-by`.
- **`abbr` on weekday headers** carries the full weekday name.
- **The glyph** is U+1F4C5 CALENDAR + U+FE0E, exported as `CALENDAR`,
  `aria-hidden`, and rendered by the overridable `renderButtonContent()`
  hook (§4.6) — the custom-element equivalent of the Svelte `children`
  snippet, since light DOM has no `<slot>`.
- The package ships zero CSS, including dialog positioning.

### 4.5 Read-only getters and public methods

| Member                        | Notes                                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `open` (getter)               | Is the dialog open?                                                                                           |
| `dialogId` (getter)           | id of the rendered dialog.                                                                                    |
| `fieldId` (getter)            | id of the rendered text field.                                                                                |
| `openDialog()`                | Open the dialog, seeding pending state from the committed value (§5.2). No-op while `disabled` or `readonly`. |
| `closeDialog(refocus = true)` | Close without committing. `value` is untouched.                                                               |
| `renderButtonContent()`       | Overridable hook building the trigger's content. Default: the `CALENDAR` glyph, `aria-hidden`.                |

### 4.6 `renderButtonContent()` — the custom-rendering hook

Light DOM has no `<slot>`, so subclassing stands in for the Svelte
`children` snippet, following `share-picker`'s `renderButtonContent()`
precedent exactly. Override it to replace the glyph; whatever it returns
is placed inside the trigger button. It re-runs on every
`#syncState()`, so a subclass reading `this.open` or `this.value` stays
current — the property that makes it behave like the reactive `children`
snippet the Svelte version exposes.

### 4.7 Re-exports

`index.ts` exports `DateTimePicker`, the civil-date helpers (`pad`,
`daysInMonth`, `formatIsoDate`, `parseIsoDate`, `toEpochDay`,
`fromEpochDay`, `addDays`, `addMonths`, `weekdayOf`, `isoWeek`,
`parseIsoTime`, `formatIsoTime`, `splitValue`, `joinValue`, `withinRange`,
`firstDayOfWeekFor`, `monthMatrix`, `monthNames`, `numericFieldOrder`,
`parseDateInput`, `parseTimeInput`, `normalizeDigits`, `gregorian`, `nextDateTimePickerId`), the
`CALENDAR` constant, and every public type. Importing it registers
`<lily-date-time-picker>`, idempotently.

The arithmetic is exported for the same reason as the Svelte original:
a consumer wiring `min`, `max`, `shortcuts`, or `isDateDisabled` is doing
date maths too, and the alternative is that they reach for a `Date` and
reintroduce the local-midnight bug §3 exists to prevent.

## 5. Behaviour

Everything in the Svelte spec's §5.1 (value shape), §5.4 (typed-input
parsing cascade, the `labels.invalid` announcement wiring, and the
field-`Escape` discard), §5.5 (range/veto/shortcut rules — vetoed days
are `aria-disabled` + `data-disabled`, focusable, refusing activation),
and §5.6 (locale resolution table) carries over verbatim — the parsing
and formatting functions are a line-for-line port, so re-read those
sections there rather than duplicating them here. What follows is the custom-element
idiom for opening/closing/committing (§5.2–§5.3, restated in terms of
attributes/properties/events) and the SSR/lifecycle/reactivity mechanics
this port had to add (§5.7–§5.8), which have no Svelte equivalent because
Svelte's reactivity does this automatically.

### 5.2 Opening

`openDialog()` samples today, seeds pending date/time from the committed
`value` (or the nearest selectable day to today / now snapped to
`minuteStep`), points the view at that month, opens, and moves focus to
the grid cursor — or, in `"time"` mode, to the first control in the
dialog. Calling it while `disabled` or `readonly` is a no-op. Activating
the trigger button toggles it: `openDialog()` when closed, `closeDialog()`
when open.

### 5.3 Committing and discarding

| Action                                                 | Effect                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Click a day, `confirmOnSelect` true                    | Commit and close.                                                                                                                                                                                                                                                                                          |
| Click a day, `confirmOnSelect` false                   | Update the pending selection only.                                                                                                                                                                                                                                                                         |
| Confirm button                                         | Commit the pending selection and close.                                                                                                                                                                                                                                                                    |
| Cancel button, or `closeDialog()`                      | Close. `value` untouched.                                                                                                                                                                                                                                                                                  |
| `Escape`                                               | Close. `value` untouched.                                                                                                                                                                                                                                                                                  |
| Clear button (renders only when `labels.clear` is set) | Set `value` to `""`, fire `onChange` + `datetimechange`, close.                                                                                                                                                                                                                                            |
| Click outside the dialog                               | Close without committing. This includes the component's own text field: the dialog claims `aria-modal="true"`, and a modal that stays open while the user edits behind it is telling assistive technology one thing and doing another. The trigger button is exempt because its own click handler toggles. |

Closing returns focus to whichever element opened the dialog — the
trigger button after a click, the **text field** after `Alt` + `Arrow
Down` — per the APG dialog pattern. Click-outside closes without moving
focus, since the user has already put it somewhere.

`onChange` / `datetimechange` fire only when the committed value actually
differs from the previous one — identical to the Svelte rule.

### 5.7 SSR and the custom-element lifecycle

No work happens before `connectedCallback()`: the constructor sets no DOM
and reads no attribute. On first connection the component samples
"today" once and seeds the initial view month/cursor from the current
`value` attribute (mirroring the Svelte original's synchronous
`initialAnchor` plus its mount-time `$effect` for "today", collapsed into
one step because a custom element has no separate SSR-render pass to
protect against a hydration mismatch — `connectedCallback` only ever
runs client-side). `nextDateTimePickerId()` mints ids from a module
counter, never `Math.random()`/`Date.now()`, matching the Svelte
original and this catalog's `nextSharePickerId()` / `nextThemePickerId()`
precedent.

After that first connection, the view month/cursor are **not**
resynchronised from `value` automatically — only `openDialog()` (and
navigation within an open dialog) touches them. This matches the Svelte
component precisely: there, `viewYear`/`viewMonth`/`cursor` are `$state`
seeded once and only ever change via explicit interaction, never via an
effect watching `value`. A `value` set from outside while the dialog is
closed updates the field display and the hidden input on the next
`#syncState()`, and the dialog will show the right month whenever it is
next opened, because `openDialog()` reseeds from the committed value
every time.

### 5.8 The `#render()` / `#syncState()` split

The load-bearing mechanism this port adds. There is no Svelte analogue —
Svelte's own reactivity does the equivalent job automatically — so this
section is the one part of the behaviour spec with no corresponding
Svelte section to defer to.

- **`#render()`** rebuilds the entire light-DOM subtree: the field, the
  trigger, the dialog, the header, the (fixed 42-cell) grid, the time
  selects, the shortcut buttons, and the footer. It **closes the dialog
  first** — a rebuild cannot preserve focus, so pretending otherwise
  would strand it on a detached node. It runs on connect, and on the
  five attributes documented as structural in §4.1's attribute table
  (`mode`, `show-week-numbers`, `hour12`, `locale`, `first-day-of-week`),
  plus assignment to the `labels` or `shortcuts` properties. Each of
  these either changes _which elements exist_ (the grid vs. no grid,
  the meridiem select's presence, the week-number column, the clear
  button, the count of shortcut buttons) or invalidates content baked
  into elements at creation time in a way cheaper to recompute from
  scratch than to special-case (locale flips every weekday/month name
  and the clock convention at once).
- **`#syncState()`** writes attributes and text content onto elements
  `#render()` already created, and creates or destroys **nothing**. It
  runs for every other attribute (`label`, `value`, `min`, `max`,
  `minute-step`, `name`, `input-id`, `described-by`, `placeholder`,
  `disabled`, `readonly`, `required`, `class`), for the `isDateDisabled`
  and `formatValue` property setters, and — critically — after every
  internal interaction: opening, closing, paging the month, moving the
  roving-tabindex cursor, selecting a day, and changing the pending
  time. This is what keeps grid paging cheap: the same 42 `<button>`
  elements persist across a `PageDown`, only their `data-date`,
  `aria-label`, `data-outside`/`data-today`/`data-selected`/
  `data-disabled`, `tabindex`, and `aria-disabled` change.
- The text field's value is written defensively:
  `#syncState()` only assigns `field.value` when it actually differs
  from what is already there, because while the user is mid-edit the
  displayed text and the internal pending-typed-text state are always
  equal by construction, and reassigning an `<input>`'s `.value` to its
  own current value would still be visible to the user as a moved caret.

`parseInput`, `onChange`, `onShortcut`, and `onInvalidInput` trigger
neither: nothing rendered depends on them, and they are read only at
action time.

### 5.8 Header step buttons

The header carries four **pairs** of step buttons, coarse to fine, with
the live period label in the middle: year, month, week, day.

- **Year and month move the grid.** Which month is shown changes; the
  cursor is carried into it, clamped to the new month's length; the
  pending selection is untouched.
- **Week and day move the pending day.** The cursor steps ±7 / ±1 civil
  days (epoch-day arithmetic, never local-midnight `Date`), the pending
  selection follows it, and the grid pages only when the new day leaves
  the shown month. A step past `min`/`max` lands on the limit. A step
  onto a vetoed day moves the cursor but leaves the pending selection
  where it was. A step never commits, even under `confirm-on-select`.

A button that can go no further (the limit's month is on screen, or the
cursor is on the limit) is `aria-disabled="true"`, never `disabled`, so it
keeps focus; pressing it moves nothing and repeats the limit.

For every key and step button, a move that would leave the `min`/`max`
window lands on the limit instead, and `labels.rangeLimit(limit, date)` is
put in the dialog's `role="status"` line (`.date-time-picker-limit`), which
is emptied by the next move that stays inside. Until 2026-12-18 such an arrow
key was refused while `Page Up` / `Page Down` and the month and year buttons
ignored the limits, so one page past `max` left every arrow key dead
(tasks.md P97-T1). A committed value outside the limits still opens on its own
month; the first move goes to the nearest limit.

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
  on `min` or `max` (§5.8).
- For a date a person knows by heart, such as a date of birth, typing it is still quicker: use the text field, or `date-field`.

### 5.9 Time zone

An opt-in native `<select>` of IANA zones, gated on `labels.timeZone`
exactly as the clear button is gated on `labels.clear`. It sits before
the grid so the zone is chosen before the instant.

- The list is `Intl.supportedValuesOf("timeZone")` at render time (418
  zones on Node 26) — **never a bundled table**. `timeZones` narrows it;
  `timeZoneLabels` changes what a zone displays as. The call is guarded,
  so a runtime without it renders an empty select rather than throwing.
- `time-zone` is a plain attribute-mirrored property, matching `value`.
  It rides its own hidden input, `{name}-time-zone`, and is reflected as
  `data-time-zone` on the root (absent while empty).
- The picker's **value contract is unchanged**. A zone is metadata about
  _where_ the civil time applies, not part of the civil time; converting
  to an instant is the consumer's job, and `datetimechange` never fires
  for a zone change.
- No zone is selected unless the consumer sets one.

### 5.10 Form reset

When the picker sits in a `<form>` and the form is reset, the picker restores the value (and time zone) it had when
first rendered — in the visible field, in the element's `value`, and in the hidden input the form submits — one tick after the
`reset` event, so the browser has reset the DOM first, and not at all when a listener cancelled the reset
(`preventDefault()`). Like a native reset, it calls no `onChange` and dispatches no `datetimechange`. The listener is added on connect and removed on disconnect. Before 2026-10-11 a reset blanked the field while `value` and the hidden input kept the date, so the field showed nothing and the form still submitted the old value.

## 6. Accessibility

Identical contract to the Svelte spec's §6 — roles/properties table
(including the `aria-disabled` day cells, the `role="status"` invalid
region, and the instructions paragraph the dialog's `aria-describedby`
points at), keyboard contract (§6.2, ported verbatim to the grid's own
`keydown` listener and the dialog's own focus trap — the field's
`Escape` discard included), and internationalisation rule (§6.3: no
user-facing string is hardcoded, including AM/PM). The two focus rules
new to that contract are carried by port-local mechanics: closing
returns focus to the element that opened the dialog (a private opener
reference captured in `openDialog()`, falling back to the trigger), and
month/year paging refocuses the grid cursor only when
`document.activeElement` was already inside the grid table — header
prev/next buttons keep focus so they can be activated repeatedly. See [`docs/accessibility.md`](../docs/accessibility.md)
for the tradeoffs, restated for this port (they are the same four as the
Svelte original, plus the note that a structural prop change closes the
dialog — a cost `share-picker` does not have, because none of its
structural attributes can change while a list is open the way `locale`
can here).

## 7. Testing acceptance criteria

`date-time-picker.test.ts` asserts every clause below; each `test(...)`
title carries its clause number. The clause numbering and content match
the Svelte canonical's §7 exactly — the arithmetic, markup, commit,
keyboard, constraint, typed-input, time/datetime, locale, and
assistive-technology clauses (§7.1–§7.55), re-expressed against this
package's DOM and attribute surface instead of Svelte's component API. Beyond §7, the
suite also covers this catalog's idiom: attribute/property mirroring,
tri-state boolean resolution, `labels`/`shortcuts` being property-only
and returning defensive copies, the `#render()`/`#syncState()` split
preserving focus and dialog state across a non-structural change while
closing it on a structural one, `renderButtonContent()` overriding and
re-running on sync, the three paired `CustomEvent`s, the absence of any
persistence, listener cleanup on disconnect, and SSR import safety.

### Pure arithmetic (mirrors §3, §4.7)

| Clause | Test asserts                                                                                     |
| ------ | ------------------------------------------------------------------------------------------------ |
| §7.1   | `parseIsoDate` rejects impossible dates (`2026-02-31`) and accepts real ones.                    |
| §7.1   | `daysInMonth` handles leap years (2024-02 → 29, 2100-02 → 28).                                   |
| §7.2   | `addDays` crosses month and year boundaries, forwards and backwards.                             |
| §7.2   | `addMonths` clamps rather than rolling over (2026-01-31 + 1 → 2026-02-28).                       |
| §7.2   | `addMonths` with a negative delta crosses the year boundary correctly.                           |
| §7.3   | `weekdayOf` returns 0 for Sunday.                                                                |
| §7.3   | `isoWeek` matches the ISO-8601 definition on the known-hard cases.                               |
| §7.4   | `toEpochDay` / `fromEpochDay` round-trip.                                                        |
| §7.5   | `splitValue` / `joinValue` round-trip per mode, and refuse a half datetime.                      |
| §7.6   | `monthMatrix` always returns 6 × 7 and starts on `firstDayOfWeek`.                               |
| §7.7   | `firstDayOfWeekFor` gives Monday for en-GB, Sunday for en-US, Monday for an unknown tag.         |
| §7.8   | `parseDateInput` reads ISO, locale-ordered numerics (en-GB vs en-US differ), and written months. |
| §7.8   | `parseDateInput` returns null for junk and for impossible dates.                                 |
| §7.9   | `parseTimeInput` reads `9:30`, `0930`, `9.30`, `1:30pm`, and rejects `25:00`.                    |

### Markup contract (mirrors §4.4)

| Clause | Test asserts                                                                                                                             |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| §7.10  | Renders the trigger with `aria-haspopup="dialog"`, `aria-expanded="false"`, and `aria-controls` pointing at the `role="dialog"` element. |
| §7.10  | The glyph renders inside `.date-time-picker-icon` with `aria-hidden="true"`.                                                             |
| §7.11  | `aria-label` names **both** the trigger and the dialog.                                                                                  |
| §7.12  | The hidden input carries `name` and the ISO value; the visible field carries the formatted display.                                      |
| §7.13  | The dialog is `hidden` until the trigger is activated.                                                                                   |
| §7.14  | The grid renders 6 rows × 7 day cells, with `data-outside` on adjacent-month days.                                                       |
| §7.15  | Exactly one day carries `tabindex="0"`.                                                                                                  |
| §7.16  | The `class` attribute lands on the rendered root; `data-mode` reflects `mode`.                                                           |
| §7.17  | Today's cell carries `data-today` and `aria-current="date"`.                                                                             |

### Selection and commit (mirrors §5.3)

| Clause | Test asserts                                                                        |
| ------ | ----------------------------------------------------------------------------------- |
| §7.18  | Clicking a day in `"date"` mode commits, fires `onChange`, and closes.              |
| §7.19  | With `confirm-on-select="false"`, clicking a day does **not** commit; Confirm does. |
| §7.20  | Cancel closes without changing `value`.                                             |
| §7.21  | `Escape` closes without changing `value`.                                           |
| §7.22  | The clear button renders only when `labels.clear` is set, and commits `""`.         |
| §7.23  | `onChange` does not fire when the committed value is unchanged.                     |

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
| §7.39  | A `parseInput` property overrides the built-in parser.                                    |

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
| §7.100 | A step button at its limit is `aria-disabled`, keeps focus, moves nothing and repeats the limit; a year step stops at the limit (P97-T1).                                                                                                                                                                                                                                                         |
| §7.101 | `today` sets the marked day, the opening month and the base of the shortcuts (P97-T2).                                                                                                                                                                                                                                                                                                            |
| §7.102 | `first-day-of-week` 7 and 0 draw the same grid, starting on Sunday (P97-T4).                                                                                                                                                                                                                                                                                                                      |
| §7.103 | `labels.weekNumber` names each week cell, and the row's Thursday decides the number, whatever day the week starts on (P97-T5).                                                                                                                                                                                                                                                                    |
| §7.104 | The month and year selects render only with their labels, show the month on screen, go straight to another month or year, keep focus and choose no day (P97-T6).                                                                                                                                                                                                                                  |
| §7.105 | The selects stay within `min` and `max`: only those years, months outside them disabled, and a year that would pass a limit lands on it (P97-T6).                                                                                                                                                                                                                                                 |
| §7.106 | The selects follow `calendar`: thirteen months in a Hebrew leap year, and a leap month finds its place in another year (P97-T6).                                                                                                                                                                                                                                                                  |
| §7.108 | A press on the icon inside the trigger opens the dialog and leaves it open; a second closes it (P97-T11).                                                                                                                                                                                                                                                                                         |
| §7.109 | Tab and Shift+Tab go to the next control and round the ends, passing one that cannot take focus, whatever the browser would skip (P97-T12).                                                                                                                                                                                                                                                       |
| §7.110 | A form gets what the field says: a date as it is typed, before blur; nothing, neither date nor zone, while the text is refused, even from a form that skips native validation (P98-T2).                                                                                                                                                                                                           |
| §7.111 | Confirm never commits a day the limits or the veto refuse, also when they changed after it was chosen; it is then `aria-disabled` and the dialog stays open. With no selectable day none is pending, and a limit more than a year away is the day offered (P98-T3).                                                                                                                               |
| §7.112 | Keys pressed while an input method composes are left to it: Enter commits nothing and Escape discards nothing (P98-T12).                                                                                                                                                                                                                                                                          |

### Assistive technology (mirrors §4.4, §5.3, §5.4, §6)

| Clause | Test asserts                                                                                                                                                                                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §7.49  | The cursor lands on a vetoed day with real focus; the day is `aria-disabled`, still tabbable, refuses `Enter`, and the cursor can continue past it.                                                  |
| §7.50  | `Escape` in the field discards the pending edit, restores the committed display, clears `aria-invalid`, and commits nothing.                                                                         |
| §7.51  | `labels.invalid` renders an empty `role="status"` region that fills on refusal, wired via `aria-errormessage` and appended to `aria-describedby`; absent without the label.                          |
| §7.52  | Closing returns focus to the field when opened by `Alt`+`Arrow Down`, and to the button when opened by click.                                                                                        |
| §7.53  | Paging from a header button keeps focus on that button while the cursor carries; paging from the grid moves focus with the cursor.                                                                   |
| §7.54  | `labels.instructions` renders keyboard help, first in the dialog, referenced by the dialog's `aria-describedby`; absent without the label.                                                           |
| §7.55  | Clicking the text field while the dialog is open closes it without committing.                                                                                                                       |
| §7.56  | The header renders eight step buttons in coarse-to-fine order around the period label, each named only by its label.                                                                                 |
| §7.57  | Day steps move the pending day ±1 civil day, keep the grid on the shown month, keep focus on the button, and commit nothing until Confirm.                                                           |
| §7.58  | Week steps move the pending day ±7 civil days and page the grid only when leaving the shown month.                                                                                                   |
| §7.59  | A step past `min`/`max` is refused; a step onto a vetoed day moves the cursor but not the pending selection.                                                                                         |
| §7.60  | The time-zone select renders only with `labels.timeZone`, is labelled by it, lists the runtime's zones after an empty option by default, sits before the grid, and starts with no zone.              |
| §7.61  | Choosing a zone updates `{name}-time-zone`, `data-time-zone`, and `onTimeZoneChange`/`timezonechange` once; `timeZones`/`timeZoneLabels` are honoured; the value and `datetimechange` are untouched. |

### Tooltip

| Clause | Test asserts                                                                                                                                                                                                                                                                                                                                                     |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §7.62  | `.date-time-picker-tooltip` renders with `role="tooltip"` right after the trigger button, holding `label` (kept in sync with it), `hidden` at rest, and the button carries no `aria-describedby`.                                                                                                                                                                |
| §7.63  | Pointer over the button shows it; leaving hides it.                                                                                                                                                                                                                                                                                                              |
| §7.64  | It stays visible while the pointer is over the tooltip itself.                                                                                                                                                                                                                                                                                                   |
| §7.65  | Keyboard focus (`:focus-visible`) on the button shows it; blur hides it; mouse-induced focus does not show it.                                                                                                                                                                                                                                                   |
| §7.66  | `Escape` on the button dismisses it without moving focus; re-entering shows it again.                                                                                                                                                                                                                                                                            |
| §7.67  | It is never shown while the dialog is open.                                                                                                                                                                                                                                                                                                                      |
| §7.68  | Pointer hover shows the tooltip with focus elsewhere; `Escape` pressed on `document.body` or another element dismisses it (WCAG 1.4.13), without `preventDefault`/`stopPropagation` or moving focus. The `document` `keydown` listener exists only while the tooltip is visible and is removed on hide, popup open, re-render and disconnect, never added twice. |

## 8. DHCW feature parity

Unchanged from the Svelte canonical's §8 — see that table. Every row
applies to this port identically; nothing here is Svelte-specific.

## 9. Deliberate departures from DHCW

Unchanged from the Svelte canonical's §9 — see that table. All twelve
departures are carried by the ported arithmetic and DOM contract, not by
anything Svelte-specific.

## 10. Out-of-scope (future, not implemented here)

Same as the Svelte canonical's §10, plus:

- Ports to the other framework catalogs remaining after this one and
  Svelte: React, Vue, Angular, Blazor, Nunjucks/Eleventy. Svelte is
  canonical per `AGENTS/helpers.md`; each port records its own forced
  deviations the way this file records §4.1 and §4.3.

## 11. Tracking

- Package directory: `lily-design-system-web-components-date-time-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-web-components-helpers/`)
- Spec version: 0.1.0
- Created: 2026-07-28
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B (or
  contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;

## Known limitations

- **Week numbers are ISO 8601 only.** `show-week-numbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (`labels.week`) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.

---

Lily™ and Lily Design System™ are trademarks.
