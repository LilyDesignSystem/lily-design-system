# DateTimePicker (Nunjucks) — Specification

Single source of truth for the `@lilydesignsystem/nunjucks-date-time-picker`
helper. This file drives implementation, testing, and documentation:
anything not in this spec is out of scope; anything in this spec must be
exercised by a test.

The canonical helper is the Svelte one
([`../../../lily-design-system-svelte-helpers/lily-design-system-svelte-date-time-picker/spec/index.md`](../../lily-design-system-svelte-date-time-picker/spec/index.md)).
Per `AGENTS/helpers.md`, Svelte wins where the catalogs disagree; §3.4
below records every place this port could not follow it literally, and
why.

Sibling files:

- `date-time-picker.njk` — the macro (server-rendered static chrome)
- `date-time-picker.client.js` — the runtime (Intl-driven rendering +
  interaction, native sheet, clipboard)
- `date-time-picker.test.ts` — vitest spec exercising every clause in §7
- `index.md` — user-facing guide
- `docs/accessibility.md` — tradeoffs, stated plainly

---

## 1. Goal

Give a Nunjucks application a drop-in, headless control for collecting a
**date**, a **time**, or **both**, that:

1. Renders a text field plus an icon button that opens a WAI-ARIA APG
   **Date Picker Dialog**: a month grid with a full keyboard contract.
2. Is **locale-correct by construction** — month names, weekday names,
   first day of week, numeric field order, 12- vs 24-hour clock and
   day-period names all come from `Intl`, never from a baked-in table.
3. Accepts **typed input** as well as pointer and keyboard selection.
4. Constrains selection with `min`, `max`, and a disabled-date rule.
5. Ships zero CSS — the consumer styles every visual aspect via the
   `date-time-picker` class hooks.

This is the fifth helper in this catalog and the hardest port. The
other four are icon-button controls whose interior is either static
data (the three `*-select` helpers' option lists, `share-picker`'s
destination links) or absent until the client builds it for other
reasons. This one is different in kind: its interior — the calendar
grid, the weekday headers, the period heading, the hour/minute option
lists — **cannot be produced by a template at all**, because producing
it needs `Intl.DateTimeFormat` and civil-date arithmetic, neither of
which a Nunjucks macro has access to. §3.4 gives the full account.

## 2. Non-goals

Unchanged from the canonical helper:

- **Time zones.** The value is a civil date and/or wall-clock time with
  no zone attached.
- **Seconds, or sub-minute precision.**
- **Ranges.** A start/end pair belongs to `calendar-range-picker`.
- **Recurrence.**
- **Persistence.** Unlike the three preference helpers, this does not
  write to `localStorage`: a date in a form is _data_, not a
  preference.
- **Relative-date parsing** ("tomorrow", "next Friday").
- **Shipped positioning CSS** for the dialog. The package stays
  headless.

## 3. Architectural decisions

### 3.1 Inherited from the canonical helper

- **Civil dates, never local-midnight `Date`.** All arithmetic goes
  through UTC epoch days. See the canonical spec §3 for the full
  argument; it applies unchanged here.
- **ISO 8601 is the value contract.** `YYYY-MM-DD`, `HH:MM`, or
  `YYYY-MM-DDTHH:MM`.
- **Pending state is separate from the committed value.** Selection
  inside the dialog writes to internal pending state; only Confirm (or
  a day click in `confirmOnSelect` mode) commits. Cancel and Escape
  leave the committed value untouched.
- **A real focus trap.** `aria-modal="true"` is a promise the browser
  does not keep on its own.
- **Labels arrive as one object.** `labels` maps directly onto a
  translation bundle, same as the canonical helper.
- **Fixed six-row grid.**
- **No dependencies beyond the DOM.** `date-time-picker.client.js` uses
  only `Intl` and standard DOM APIs — no date library, no framework.

### 3.2 The macro / client.js split, and why it falls differently here

Every helper in this catalog splits into a macro (markup) and a
`client.js` (behaviour). For the first four helpers the split is a
convenience: the macro _could_, in principle, render every visible
character, and the client.js exists to wire _interaction_ onto
otherwise-complete markup. `share-picker` is the strongest case of
this — its destination links are real, final, and useful with no
client at all (see its `docs/ssr.md`).

`date-time-picker` cannot work that way. Rendering the calendar
requires:

- Weekday names and their order, from `Intl.DateTimeFormat` +
  `Intl.Locale.prototype.getWeekInfo` (or a locale fallback table).
- The "March 2026" period heading, from `Intl.DateTimeFormat`.
- Every day cell's number, its month membership, its
  today/selected/disabled state, and its full-date `aria-label` — all
  a function of `Intl` plus the current date.
- The hour/minute/meridiem option lists, including whether the
  meridiem select should exist at all (a locale property) and what its
  two option labels say (also a locale property).

None of this is renderable ahead of time by a template that cannot call
Intl. So unlike the other four helpers, the macro here does not render
a complete-but-inert version of the interior — it renders **no
interior at all**: an empty `<thead><tr>`, an empty `<tbody>`, an empty
`<span>` for the period, and empty `<select>` elements for hour and
minute. `date-time-picker.client.js` builds all of it, every time the
view changes (open, month/year paging), the same way the canonical
Svelte component's reactive re-render does — except imperatively,
because there is no reactivity here to lean on.

What the macro _can_ and does render directly, because it needs no
Intl and no per-day computation: the trigger button, the hidden input,
the header's four navigation buttons (their `aria-label`s are static
strings from `labels`), the hour/minute `<label>`s, every shortcut
button (plain data — see §3.4 point 4), and the clear/cancel/confirm
footer.

### 3.3 SSR / no-JS story

Consequently, this helper's markup is **not usably rendered without
JavaScript**, in the same way the three `*-select` helpers are not —
but for a stronger reason. Their listbox is inert because opening it is
a JS-only affordance; this control's _entire calendar interior_ does
not exist server-side at all. Only the text field participates in a
plain form post (via the hidden input, carrying whatever `value` was
supplied), and the trigger button has no handler and the dialog stays
`hidden`. See `docs/accessibility.md` for the full account of what this
costs.

### 3.4 DEVIATIONS from the canonical Svelte props

The canonical helper has four props typed as functions, plus one prop
whose _rendering_ depends on a runtime computation a macro cannot make.

**1. `isDateDisabled: (isoDate: string) => boolean`.** A macro cannot
evaluate a predicate, and — per §3.2 — the calendar it would gate is
not rendered by the macro at all, so there would be nothing to apply it
to even if it could. The macro instead accepts `disabledDates`, an
array of ISO date strings, emitted as a JSON `data-lily-*` attribute.
`date-time-picker.client.js` reads it as the **baseline** disabled set
— including on a root hydrated with `autoInit()` and no custom
JavaScript at all — and a real `isDateDisabled` function passed to
`initDateTimePicker` **replaces** that baseline (not unions with it)
for rules a finite list cannot express, e.g. "no weekends". A consumer
who needs both combines them into one function of their own; the
client does not attempt to merge a list and a predicate on the
consumer's behalf, since which behaviour that should mean is not
obvious enough to guess. See `date-time-picker.njk`'s header comment
for the same account at the point of use.

**2. `formatValue: (value: string) => string`** and **`parseInput:
(text: string) => string | null`.** Purely client-side concerns —
formatting and parsing both require running JavaScript, and the macro
does not attempt to format the field's initial value at all (see
point 3). No macro-side substitute is needed; both pass straight
through as `initDateTimePicker(root, {formatValue, parseInput})`
options, identical in shape and behaviour to the canonical props.

**3. `hour12: boolean`, locale-resolved when unset.** The canonical
helper resolves this from `locale` via `Intl` when the prop is absent.
A macro cannot call `Intl`, so it cannot decide whether the meridiem
control should exist — and per §3.2, it never renders that control at
all. `date-time-picker.client.js` resolves `hour12` (from the opt, the
`data-lily-date-time-picker-hour12` attribute, or the locale, in that
order) and creates the meridiem `<label>` + `<select>` itself, only
when the resolved clock turns out to be 12-hour. Its label comes from
`labels.meridiem`, forwarded as a `data-lily-date-time-picker-meridiem-label`
attribute since the element it names does not exist at render time.

**4. `onChange` / `onShortcut` / `onInvalidInput`.** All functions, all
client-only concerns with nothing to deviate — they pass straight
through as `initDateTimePicker` callback options.

**Not a deviation: `shortcuts`.** Each shortcut is plain data (`id`,
`label`, `days`/`months`/`date` — no functions), so unlike 1–3 there is
nothing here a macro cannot render. `date-time-picker.njk` renders each
shortcut as a real `<button>` up front, exactly like any other static
list — the same way `share-picker.njk` renders `targets` directly. A
consumer building a root purely in JavaScript may still pass
`shortcuts` to `initDateTimePicker`, which then **replaces** the
pre-rendered buttons (client wins), matching `share-picker`'s
function-`href`-on-the-client precedent.

**Also not a deviation: the initial field value.** The macro renders
`opts.value` **raw** (the ISO string, unformatted) into the text
field's `value` attribute, because formatting it locale-correctly
needs `Intl`. `date-time-picker.client.js` reformats it — via
`formatValue` if supplied, else `defaultFormatValue` — the moment
`initDateTimePicker` runs, with no visible flash in practice since
hydration happens before the user can focus the field. This mirrors
§5.7 of the canonical spec, adjusted for the fact that there is no
server/client _rendering_ boundary to protect here, only a
macro/client-runtime one.

## 4. Public API

### 4.1 Macro parameters

`{% from "./date-time-picker.njk" import dateTimePicker %}` →
`{{ dateTimePicker(opts) }}`

| Key                                  | Type                         | Required | Default                              | Purpose                                                                                                                                |
| ------------------------------------ | ---------------------------- | -------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `label`                              | string                       | yes      | —                                    | Accessible name for **both** the trigger button and the dialog.                                                                        |
| `labels`                             | object                       | yes      | —                                    | Every other user-facing string. See §4.2.                                                                                              |
| `mode`                               | `"date"｜"time"｜"datetime"` | no       | `"date"`                             | What to collect.                                                                                                                       |
| `value`                              | string                       | no       | `""`                                 | ISO value, rendered **raw**. See §3.4.                                                                                                 |
| `locale`                             | string                       | no       | —                                    | BCP 47 tag. Forwarded as a data attribute; init opts win.                                                                              |
| `min` / `max`                        | string                       | no       | —                                    | Inclusive ISO date bounds.                                                                                                             |
| `disabledDates`                      | array                        | no       | `[]`                                 | ISO date strings. See the `isDateDisabled` deviation, §3.4.1.                                                                          |
| `today`                              | string                       | no       | the device's date                    | Today's ISO date, when the service's own can differ: the marked day, the month an empty picker opens on and the base of the shortcuts. |
| `firstDayOfWeek`                     | number                       | no       | from `locale`                        | 0 or 7 = Sunday, 1 = Monday … 6 = Saturday.                                                                                            |
| `minuteStep`                         | number                       | no       | `1`                                  | Granularity of the minute select.                                                                                                      |
| `hour12`                             | boolean                      | no       | resolved from `locale` (client)      | See the `hour12` deviation, §3.4.3.                                                                                                    |
| `showWeekNumbers`                    | boolean                      | no       | `false`                              | Render an ISO-8601 week column. ISO 8601 only; see Known limitations.                                                                  |
| `shortcuts`                          | array                        | no       | `[]`                                 | `{id, label, days?, months?, date?}`. Rendered directly — see §3.4.                                                                    |
| `confirmOnSelect`                    | boolean                      | no       | `mode === "date"`                    | Commit and close on day click.                                                                                                         |
| `name`                               | string                       | no       | `"date-time"`                        | `name` of the hidden input; also the id-derivation discriminator.                                                                      |
| `timeZone`                           | string                       | no       | `""`                                 | Initial selected IANA zone, or `""` for none. Rides `{name}-time-zone` and `data-time-zone`. See §5.9.                                 |
| `timeZones`                          | array                        | no       | `Intl.supportedValuesOf("timeZone")` | Zones offered by the select (init opt, since the macro cannot call Intl).                                                              |
| `timeZoneLabels`                     | object                       | no       | `{}`                                 | Display text per zone id (init opt).                                                                                                   |
| `id`                                 | string                       | no       | `date-time-picker-{name}`            | Id prefix. Supply an explicit id for two instances sharing a name.                                                                     |
| `inputId`                            | string                       | no       | `{id}-input`                         | `id` of the text field, for a consumer `<label for>`.                                                                                  |
| `describedBy`                        | string                       | no       | —                                    | Forwarded as `aria-describedby`.                                                                                                       |
| `placeholder`                        | string                       | no       | —                                    | Placeholder for the text field.                                                                                                        |
| `disabled` / `readonly` / `required` | boolean                      | no       | `false`                              | Field state.                                                                                                                           |
| `classes`                            | string                       | no       | —                                    | Extra CSS classes on the root.                                                                                                         |
| `attributes`                         | object                       | no       | —                                    | Extra HTML attributes spread onto the root.                                                                                            |
| `{% call %}` body                    | —                            | no       | the 📅 glyph                         | Replaces the glyph inside the button.                                                                                                  |

Each entry in `shortcuts`:

| Key      | Type   | Required | Purpose                                                     |
| -------- | ------ | -------- | ----------------------------------------------------------- |
| `id`     | string | yes      | Passed back to `onShortcut`.                                |
| `label`  | string | yes      | Visible button text.                                        |
| `days`   | number | no       | Days from today. Mutually exclusive with `months` / `date`. |
| `months` | number | no       | Calendar months from today.                                 |
| `date`   | string | no       | An absolute ISO date.                                       |

### 4.2 `labels`

```
labels = {
  previousYear:  string  // required — names an always-rendered button
  previousMonth: string  // required
  previousWeek:  string  // required
  previousDay:   string  // required
  nextDay:       string  // required
  nextWeek:      string  // required
  nextMonth:     string  // required
  nextYear:      string  // required
  confirm:       string  // required
  cancel:        string  // required
  hour:          string  // required when mode includes a time
  minute:        string  // required when mode includes a time
  meridiem:      string  // required when the resolved clock is 12-hour
  week:          string  // required when showWeekNumbers
  clear:         string  // optional — the clear button renders only when supplied
  timeZone:      string  // optional — the time-zone select renders only when supplied
  invalid:       string  // optional — the invalid-input live region renders only when supplied
  instructions:  string  // optional — dialog keyboard help, described-by the dialog when supplied
  month:         string  // optional — the month select renders only when supplied
  year:          string  // optional — the year select renders only when supplied
  weekNumber:    (week) => string         // optional, init opts only — a week cell's accessible name
  rangeLimit:    (limit, date) => string  // optional, init opts only — shown and announced at a limit ("min" | "max")
}
```

Identical in shape and requiredness to the canonical helper's
`DateTimePickerLabels`. `meridiem`'s requirement is enforced later here
than in Svelte — the macro cannot know whether the clock is 12-hour
(§3.4.3), so the gate is applied on the client, at the point the
meridiem select is actually built.

The optional entries gate optional UI: a control whose accessible name
we invented in English is the defect this package exists to avoid, so
the component would rather not render a control than name it for you.
`invalid` and `instructions` follow the same rule for announcements:
without `invalid`, refusing typed text flips `aria-invalid` but
announces nothing; without `instructions`, the dialog carries no
keyboard help. Supplying both is strongly recommended. Either may be
supplied at render time (in the macro's `labels`) or at init time (in
`initDateTimePicker`'s `labels` opt); when only the init opts carry
one, the client builds the element itself, the same way it builds the
meridiem select. Init opts win over rendered text. The same goes for
`month` and `year`, whose selects the macro renders empty, because their
options need Intl.

`weekNumber` and `rangeLimit` are functions, which a data attribute cannot
carry, so they are read from `initDateTimePicker`'s `labels` only; a
function given to the macro is ignored.

### 4.3 DOM contract

What the macro renders (elements present with no JavaScript at all):

```html
<div
  class="date-time-picker {classes}"
  data-lily-date-time-picker-root
  data-mode="date"
  data-lily-date-time-picker-name="{name}"
  …
>
  <input
    type="hidden"
    name="{name}"
    value="{value}"
    data-lily-date-time-picker-hidden-input
  />
  <!-- labels.timeZone only: the zone's own form participation. -->
  <input
    type="hidden"
    name="{name}-time-zone"
    value="{timeZone}"
    data-lily-date-time-picker-hidden-time-zone
  />

  <div class="date-time-picker-field">
    <input
      class="date-time-picker-input"
      id="{fieldId}"
      type="text"
      autocomplete="off"
      value="{value}"
      data-lily-date-time-picker-input
    />
    <button
      type="button"
      class="date-time-picker-button"
      aria-label="{label}"
      aria-haspopup="dialog"
      aria-expanded="false"
      aria-controls="{dialogId}"
      data-lily-date-time-picker-button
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
      id="{id}-tooltip"
      hidden
    >
      {label}
    </div>
  </div>

  <!-- labels.invalid only: always present, EMPTY while valid; the
       message text rides in a root data attribute for client.js. -->
  <span
    class="date-time-picker-status"
    id="{statusId}"
    role="status"
    data-lily-date-time-picker-status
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
    data-lily-date-time-picker-dialog
  >
    <!-- labels.instructions only: keyboard help, first child, spoken
         once on open via the dialog's aria-describedby. -->
    <p
      class="date-time-picker-instructions"
      id="{instructionsId}"
      data-lily-date-time-picker-instructions
    >
      …
    </p>
    <div class="date-time-picker-header">
      <!-- date modes only -->
      <button
        class="date-time-picker-previous-year"
        aria-label="…"
        data-lily-date-time-picker-previous-year
      >
        …
      </button>
      <button
        class="date-time-picker-previous-month"
        aria-label="…"
        data-lily-date-time-picker-previous-month
      >
        …
      </button>
      <button
        class="date-time-picker-previous-week"
        aria-label="…"
        data-lily-date-time-picker-previous-week
      >
        …
      </button>
      <button
        class="date-time-picker-previous-day"
        aria-label="…"
        data-lily-date-time-picker-previous-day
      >
        …
      </button>
      <span
        class="date-time-picker-period"
        id="{periodId}"
        aria-live="polite"
        data-lily-date-time-picker-period
        ><!-- filled by client.js --></span
      >
      <button
        class="date-time-picker-next-day"
        aria-label="…"
        data-lily-date-time-picker-next-day
      >
        …
      </button>
      <button
        class="date-time-picker-next-week"
        aria-label="…"
        data-lily-date-time-picker-next-week
      >
        …
      </button>
      <button
        class="date-time-picker-next-month"
        aria-label="…"
        data-lily-date-time-picker-next-month
      >
        …
      </button>
      <button
        class="date-time-picker-next-year"
        aria-label="…"
        data-lily-date-time-picker-next-year
      >
        …
      </button>
    </div>
    <!-- labels.timeZone only: the WRAPPER + empty select are macro-
         rendered (the gate needs no Intl call); client.js fills the
         <option> list, the same split as the hour/minute selects. -->
    <div
      class="date-time-picker-time-zone"
      data-lily-date-time-picker-time-zone-wrap
    >
      <label
        class="date-time-picker-time-zone-label"
        for="{id}-time-zone"
        >…</label
      >
      <select
        class="date-time-picker-time-zone-select"
        id="{id}-time-zone"
        data-lily-date-time-picker-time-zone
      ></select>
    </div>
    <table
      class="date-time-picker-calendar"
      role="grid"
      aria-labelledby="{periodId}"
      data-lily-date-time-picker-calendar
    >
      <thead>
        <tr data-lily-date-time-picker-weekdays>
          <th
            class="date-time-picker-week-heading"
            scope="col"
            abbr="…"
          >
            …
          </th>
          <!-- showWeekNumbers only -->
          <!-- weekday <th>s: filled by client.js -->
        </tr>
      </thead>
      <tbody data-lily-date-time-picker-grid>
        <!-- day rows: filled by client.js -->
      </tbody>
    </table>

    <div
      class="date-time-picker-time"
      data-lily-date-time-picker-time
    >
      <!-- time modes only -->
      <label
        class="date-time-picker-time-label"
        for="{hourId}"
        >…</label
      >
      <select
        class="date-time-picker-hour"
        id="{hourId}"
        data-lily-date-time-picker-hour
      ></select>
      <label
        class="date-time-picker-time-label"
        for="{minuteId}"
        >…</label
      >
      <select
        class="date-time-picker-minute"
        id="{minuteId}"
        data-lily-date-time-picker-minute
      ></select>
      <!-- meridiem label+select: created by client.js, hour12 only -->
    </div>

    <div
      class="date-time-picker-shortcuts"
      data-lily-date-time-picker-shortcuts
    >
      <button
        class="date-time-picker-shortcut"
        data-shortcut-id="…"
        data-days="…"
      >
        …
      </button>
    </div>

    <div class="date-time-picker-footer">
      <button class="date-time-picker-clear">…</button>
      <!-- labels.clear only -->
      <button class="date-time-picker-cancel">…</button>
      <button class="date-time-picker-confirm">…</button>
    </div>
  </div>
</div>
```

**Tooltip.** `.date-time-picker-tooltip` is a sibling right after the calendar trigger button, always in the markup, `hidden` at rest, holding the button's `label` text (no new macro argument, no new English). `client.js` shows it while the pointer is over the button or over the tooltip itself (hoverable) and while the button has keyboard focus (`:focus-visible`; a mouse click's focus does not count); `Escape` dismisses it without moving focus, wherever focus is while the tooltip is visible (a document-level `keydown` listener exists only while it is shown, so pointer-hover-only works too; WCAG 1.4.13), until the pointer re-enters or focus leaves and returns; it is never shown while the dialog is open. It is purely visual: the text duplicates the button's `aria-label`, so it is deliberately **not** linked with `aria-describedby` (that would announce the name twice). Position and appearance are consumer/theme CSS, via the `hidden` attribute. Canonical reference: the Svelte helper's Tooltip paragraph.

What `date-time-picker.client.js` additionally builds, every time the
view changes: the weekday `<th>` row, every `<tbody>` row's day
`<button>`s (with `data-date`, `data-outside`, `data-today`,
`data-selected`, `data-disabled`, `aria-label`, `aria-current`,
`aria-disabled`, `tabindex`), the period heading's text, the
hour/minute `<option>` lists, and — when the resolved clock is
12-hour — the meridiem `<label>` + `<select>` themselves. It also
builds the status region and the instructions paragraph when the
corresponding label arrives only at init time (§4.2).

**Vetoed days are `aria-disabled`, never the `disabled` attribute.** A
`disabled` button refuses focus, so arrowing across a blocked week goes
silent for a screen reader while the visible focus stays behind — and
the "exactly one tabbable day" invariant breaks the moment the cursor
lands on one. `aria-disabled` keeps the day focusable and announced as
unavailable; activation is refused in the select handler. The
`data-disabled` attribute rides along for consumer CSS — `:disabled`
selectors on `.date-time-picker-day` do not match.

CSS class hooks are otherwise identical to the canonical helper's
`date-time-picker-*` names; a consumer's CSS written against the
Svelte version's markup applies unchanged here once the client has run.

### 4.4 `date-time-picker.client.js` exports

Civil-date arithmetic: `pad`, `daysInMonth`, `formatIsoDate`,
`parseIsoDate`, `toEpochDay`, `fromEpochDay`, `addDays`, `addMonths`,
`weekdayOf`, `isoWeek`, `parseIsoTime`, `formatIsoTime`, `splitValue`,
`joinValue`, `withinRange`, `firstDayOfWeekFor`, `monthMatrix`,
`monthNames`, `numericFieldOrder`, `parseDateInput`, `parseTimeInput`.

Locale-driven formatting: `localeUsesHour12`, `dayPeriodName`,
`dayLabel`, `defaultFormatValue`.

Lifecycle: `initDateTimePicker(root, opts?)`, `autoInit(opts?)`,
`nextDateTimePickerId`, the `CALENDAR` glyph constant.

`initDateTimePicker` opts: `label`, `labels`, `locale`, `min`, `max`,
`today`, `isDateDisabled`, `firstDayOfWeek`, `minuteStep`, `hour12`,
`showWeekNumbers`, `shortcuts`, `confirmOnSelect`, `formatValue`,
`parseInput`, `onChange`, `onShortcut`, `onInvalidInput`. Init opts win
over the rendered `data-lily-*` attributes. Returns `{open, close,
commit, clear, getValue, destroy}`.

The arithmetic is exported for the same reason the canonical helper
exports it: a consumer wiring `min`, `max`, `shortcuts` or
`isDateDisabled` is doing date maths too, and the alternative is that
they reach for a `Date` and reintroduce the local-midnight bug §3.1
exists to prevent.

## 5. Behaviour

Unchanged from the canonical helper's §5, except where a clause
references a prop shape §3.4 alters. In particular:

### 5.1 Value

`value` is ISO and mode-shaped, exactly as canonical. An incomplete
`"datetime"` is never committed.

### 5.2 Opening

Identical to canonical: on open the control samples today, seeds
pending date/time from the committed value (or the nearest selectable
day / now snapped to `minuteStep`), points the view at that month, and
moves focus to the grid cursor — or, in `"time"` mode, to the first
control in the dialog. Because the grid did not exist before this
moment (§3.2), "pointing the view at that month" here means _building_
the grid for that month, not merely scrolling to it.

### 5.3 Committing and discarding

Identical table to canonical (Confirm / Cancel / Escape / Clear /
click-outside). Click-outside includes the component's **own text
field**: the dialog claims `aria-modal="true"`, and a modal that stays
open while the user edits behind it is telling assistive technology one
thing and doing another. The trigger button is exempt because its own
handler toggles.

Closing returns focus to whichever element opened the dialog — the
trigger button after a click, the **text field** after `Alt` + `Arrow
Down` — per the APG dialog pattern. Click-outside closes without moving
focus, since the user has already put it somewhere.

### 5.4 Typed input

Identical parse cascade to canonical: `parseInput` override, then ISO,
then locale-ordered numerics, then written months. Unchanged behaviour
for unparseable or out-of-range text (marked invalid, never silently
snapped).

When `labels.invalid` is supplied, the refusal is also _announced_: the
`role="status"` region fills with the message, and the field points at
it via `aria-errormessage` plus `aria-describedby` (appended after the
consumer's `describedBy`). Without an announcement, a screen-reader
user who has already tabbed away never learns their date was refused.

`Escape` in the field discards a pending edit: the committed value
returns to display and the invalid state clears, without committing
anything — the same contract Escape has inside the dialog. The
keystroke does not propagate, so a surrounding dialog stays open. When
no edit is pending the key is untouched.

### 5.5 Range and vetoes

`min` / `max` are inclusive, as canonical. Where canonical says
"vetoed by `isDateDisabled`", read "vetoed by the effective disabled
rule" here — the client-supplied `isDateDisabled` function when given,
else the macro's `disabledDates` list. See §3.4.1.

A vetoed day renders `aria-disabled="true"` (plus `data-disabled` for
CSS) and refuses activation — never the `disabled` attribute, per §4.3.
The keyboard cursor may still land on a vetoed day inside the range,
with real focus and a screen-reader announcement, so arrowing across a
blocked week works. A move that would leave the `min`/`max` window lands
on the limit instead, for every key and step button, and
`labels.rangeLimit(limit, date)` is put in the dialog's `role="status"`
line (`.date-time-picker-limit`), which is emptied by the next move that
stays inside. Until 2026-12-18 such an arrow key was refused while
`Page Up` / `Page Down` and the month and year buttons ignored the limits,
so one page past `max` left every arrow key dead (tasks.md P97-T1). A
committed value outside the limits still opens on its own month; the first
move goes to the nearest limit.

### 5.6 Locale resolution

Identical table to canonical (`Intl.DateTimeFormat` for names,
`getWeekInfo` + region table for first day of week, `formatToParts`
for numeric field order and the 12/24-hour clock, the `dayPeriod` part
for AM/PM names). Every one of these is overridable, exactly as
canonical — via an `initDateTimePicker` opt rather than a component
prop.

### 5.7 SSR / hydration

There is no server/client _rendering_ boundary in the canonical sense —
Nunjucks output is HTML text, not a component tree a client
hydrates against. The analogous boundary here is macro-render-time vs.
`initDateTimePicker`-run-time, and §3.2/§3.3 describe it in full: the
macro renders the fixed chrome and a raw, unformatted field value; the
first call to `initDateTimePicker` builds everything Intl-dependent —
weekday header, grid (seeded from `value`, not "today", if present),
time options, and reformats the field — synchronously, before any user
interaction is possible.

### 5.8 Header step buttons

The header carries four **pairs** of step buttons, coarse to fine, with
the live period label in the middle: year, month, week, day. Year and
month move the grid (which month is shown; the pending selection is
untouched). Week and day move the **pending day** itself by ±7 / ±1
civil days (epoch-day arithmetic) and page the grid only when the new
day leaves the shown month; a step past `min`/`max` lands on the limit (§5.5), a step
onto a vetoed day moves the cursor but not the pending selection, and a
step never commits. All eight keep focus on the button that was pressed
and announce through the single `aria-live="polite"` period label.
A button that can go no further (the limit's month is on screen, or the
cursor is on the limit) is `aria-disabled="true"`, never `disabled`, so it
keeps focus; pressing it moves nothing and repeats the limit.
Identical semantics to the Svelte canonical §5.8 — no port deviation
here, since none of it needs Intl.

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
exactly as the clear button is gated on `labels.clear`. The macro
renders the wrapper `<div>`, `<label>`, and an _empty_ `<select>` — the
gate is a string check, not an Intl call — and
`date-time-picker.client.js` fills in the `<option>` list on init, the
same split already used for the hour/minute selects (deviation 5, §3.4
of the doc comment). The list is `Intl.supportedValuesOf("timeZone")`
by default (418 zones on Node 26) — never a bundled table; the
`timeZones`/`timeZoneLabels` init opts narrow/relabel it. The selected
zone rides its own hidden input, `{name}-time-zone` (macro-rendered,
gated the same way), and is reflected as `data-time-zone` on the root
once the client applies it. The value contract is unchanged — a zone is
metadata about _where_ the civil time applies, not part of it — and
`onChange`/`datetimechange` never fire for a zone change.

### 5.10 Form reset

When the picker sits in a `<form>` and the form is reset, the picker restores the value (and time zone) it had when
first rendered — in the visible field, in the controller (`getValue()`), and in the hidden input the form submits — one tick after the
`reset` event, so the browser has reset the DOM first, and not at all when a listener cancelled the reset
(`preventDefault()`). Like a native reset, it calls no `onChange`. `destroy()` removes the listener. Before 2026-10-11 a reset put the server-rendered field back to the initial date while the hidden input — which has no separate default — and the controller kept the typed one, so the field showed one date and the form submitted another.

## 6. Accessibility

### 6.1 Roles and properties

Identical table to the canonical helper's §6.1 — every ARIA
role/property named there is produced here too, whichever side (macro
or client) produces the element it is on. That includes the additions:
`aria-disabled="true"` on vetoed day buttons (focusable, refuses
activation), the `role="status"` region wired to the field via
`aria-errormessage` / appended `aria-describedby` while invalid
(`labels.invalid`), and the instructions paragraph the dialog's
`aria-describedby` references (`labels.instructions`).

### 6.2 Keyboard contract

Identical to canonical §6.2 in full: field `Enter` / `Alt+ArrowDown` /
`Escape` (discard a pending typed edit; no-op when nothing is pending);
grid arrows / Home / End / PageUp / PageDown / Shift+PageUp / Shift+PageDown
/ Enter / Space; dialog `Escape` / `Tab` focus trap; roving `tabindex`
on the grid.

The grid's roving `tabindex` keeps exactly one day tabbable — an
invariant `aria-disabled` preserves and the `disabled` attribute would
break. Paging the view carries the cursor with it, clamped into the new
month; _focus_ follows the cursor only when it was already in the grid
(`Page Up` / `Page Down`), because the cell it sat on no longer exists.
Paging from the header buttons leaves focus on the header button, so
"next month" can be activated repeatedly without being yanked into the
grid.

Closing the dialog returns focus to the element that opened it — button
or text field — per §5.3.

### 6.3 Internationalisation

Identical to canonical: every string in `label` and `labels` passes
through verbatim, with no English default anywhere gating optional UI.

### 6.4 Accessibility tradeoffs

Stated plainly in [`../docs/accessibility.md`](../docs/accessibility.md),
which also carries the one tradeoff that is new to this port: **no
usable no-JS path**, discussed in §3.3 above.

## 7. Testing acceptance criteria

`date-time-picker.test.ts` asserts every clause below, mapped 1:1 onto
the canonical Svelte spec's §7.1–§7.55 (adjusted for the macro/client
split where a clause references markup that only exists after
`initDateTimePicker` runs), plus a final group of Nunjucks-specific
clauses.

### Pure arithmetic (mirrors §3, §4.4)

| Clause | Test asserts                                                                             |
| ------ | ---------------------------------------------------------------------------------------- |
| §7.1   | `parseIsoDate` rejects impossible dates (`2026-02-31`) and accepts real ones.            |
| §7.1   | `daysInMonth` handles leap years (2024-02 → 29, 2100-02 → 28).                           |
| §7.2   | `addDays` crosses month and year boundaries, forwards and backwards.                     |
| §7.2   | `addMonths` clamps rather than rolling over (2026-01-31 + 1 → 2026-02-28).               |
| §7.2   | `addMonths` with a negative delta crosses the year boundary correctly.                   |
| §7.3   | `weekdayOf` returns 0 for Sunday.                                                        |
| §7.3   | `isoWeek` matches the ISO-8601 definition on the known-hard cases.                       |
| §7.4   | `toEpochDay` / `fromEpochDay` round-trip.                                                |
| §7.5   | `splitValue` / `joinValue` round-trip per mode, and refuse a half datetime.              |
| §7.6   | `monthMatrix` always returns 6 × 7 and starts on `firstDayOfWeek`.                       |
| §7.7   | `firstDayOfWeekFor` gives Monday for en-GB, Sunday for en-US, Monday for an unknown tag. |
| §7.8   | `parseDateInput` reads ISO, locale-ordered numerics, and written months.                 |
| §7.8   | `parseDateInput` returns null for junk and for impossible dates.                         |
| §7.9   | `parseTimeInput` reads `9:30`, `0930`, `9.30`, `1:30pm`, and rejects `25:00`.            |

### Markup contract (mirrors §4.3)

| Clause | Test asserts                                                                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §7.10  | Renders the trigger with `aria-haspopup="dialog"`, `aria-expanded="false"`, and `aria-controls` pointing at the `role="dialog"` element — macro output alone.             |
| §7.10  | The glyph renders inside `.date-time-picker-icon` with `aria-hidden="true"` — macro output alone.                                                                         |
| §7.11  | `aria-label` names **both** the trigger and the dialog.                                                                                                                   |
| §7.12  | The hidden input carries `name` and the ISO value; the visible field carries the **raw** value pre-hydration and the **formatted** value after `initDateTimePicker` runs. |
| §7.13  | The dialog is `hidden` until the trigger is activated.                                                                                                                    |
| §7.14  | The grid renders 6 rows × 7 day cells, with `data-outside` on adjacent-month days, after hydration.                                                                       |
| §7.15  | Exactly one day carries `tabindex="0"`.                                                                                                                                   |
| §7.16  | Extra attributes spread onto the root; `data-mode` reflects `mode` — macro output alone.                                                                                  |
| §7.17  | A `{% call %}` body replaces the glyph — macro output alone.                                                                                                              |

### Selection and commit (mirrors §5.3)

| Clause | Test asserts                                                                     |
| ------ | -------------------------------------------------------------------------------- |
| §7.18  | Clicking a day in `"date"` mode commits, fires `onChange`, and closes.           |
| §7.19  | With `confirmOnSelect: false`, clicking a day does **not** commit; Confirm does. |
| §7.20  | Cancel closes without changing the value.                                        |
| §7.21  | `Escape` closes without changing the value.                                      |
| §7.22  | The clear button renders only when `labels.clear` is set, and commits `""`.      |
| §7.23  | `onChange` does not fire when the committed value is unchanged.                  |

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
| §7.30  | `disabledDates` (the `isDateDisabled` macro substitute, §3.4.1) marks individual days `aria-disabled`.     |
| §7.30  | A real `isDateDisabled` function at init time **replaces** the `disabledDates` baseline.                   |
| §7.31  | Clicking a disabled day does not commit.                                                                   |
| §7.32  | A shortcut moves the pending selection and fires `onShortcut`.                                             |
| §7.33  | A shortcut resolving to a blocked date does nothing.                                                       |

### Typed input (mirrors §5.4)

| Clause | Test asserts                                                                                |
| ------ | ------------------------------------------------------------------------------------------- |
| §7.34  | Typing an ISO date and blurring commits it.                                                 |
| §7.35  | Typing a locale-ordered numeric date commits the right day.                                 |
| §7.36  | Unparseable text sets `aria-invalid` and fires `onInvalidInput` without changing the value. |
| §7.37  | Text parsing to an out-of-range date is rejected the same way.                              |
| §7.38  | Clearing the field commits `""`.                                                            |
| §7.39  | A `parseInput` opt overrides the built-in parser.                                           |

### Time and datetime (mirrors §5.1)

| Clause | Test asserts                                                                            |
| ------ | --------------------------------------------------------------------------------------- |
| §7.40  | `"time"` mode renders hour and minute selects and no grid.                              |
| §7.41  | `minuteStep` controls the minute options.                                               |
| §7.42  | `"datetime"` mode renders both the grid and the time selects.                           |
| §7.43  | `joinValue` (and therefore commit) refuses a date with no time, or a time with no date. |
| §7.44  | `hour12` renders a meridiem select whose labels come from the locale.                   |

### Locale (mirrors §5.6)

| Clause | Test asserts                                                                                                                                                                                                                                                                                                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| §7.45  | Weekday headings start on Monday for en-GB and Sunday for en-US.                                                                                                                                                                                                                                                                                                                                  |
| §7.46  | `firstDayOfWeek` overrides the locale.                                                                                                                                                                                                                                                                                                                                                            |
| §7.47  | Month names and day `aria-label`s follow `locale`.                                                                                                                                                                                                                                                                                                                                                |
| §7.48  | `showWeekNumbers` renders a week column with ISO week numbers.                                                                                                                                                                                                                                                                                                                                    |
| §7.90  | The heading and day labels are Gregorian in every locale (`gregorian(locale)` forces `-u-ca-gregory`), so `fa-IR`, `th-TH` and Japanese-era locales name the month the grid shows.                                                                                                                                                                                                                |
| §7.91  | Typed dates accept native digits (Arabic-Indic, Persian, Devanagari, Bengali, ...), via `normalizeDigits`.                                                                                                                                                                                                                                                                                        |
| §7.92  | `parseTimeInput(text, locale)` accepts native digits and the locale's own day-period words, as well as `am`/`pm`.                                                                                                                                                                                                                                                                                 |
| §7.93  | In a right-to-left layout the grid's ArrowLeft and ArrowRight swap (`logicalKey(key, isRtl(grid))`, from `direction.ts`, a copy of `shared/direction.ts`).                                                                                                                                                                                                                                        |
| §7.94  | `disabled` also disables both hidden inputs (the date and `{name}-time-zone`), so a disabled picker submits nothing; `readonly` still submits (P72-T3).                                                                                                                                                                                                                                           |
| §7.95  | A rejected typed edit (an impossible or out-of-range day) sets the field's custom validity (`labels.invalid`, else the rejected text), so the form will not submit the last committed date behind it; Escape, a correction and a form reset clear it (P72-T1).                                                                                                                                    |
| §7.96  | Typed years are checked as written: `2e3` and a five-digit year are rejected, `0099` is the year 99, only a two-digit year pivots at 70, and every date it commits passes the ISO parser (P72-T5).                                                                                                                                                                                                |
| §7.97  | The field reads back its own display text in every locale: after the separated forms, `parseDisplayDate` takes the locale's literals, month names (short, long and genitive) and field order from the display format itself, so `Dec 07, 2026` (en-US), `2026年12月07日` and `07 дек. 2026 г.` parse; a round trip over the 64 label-pack locales and the edit to `Dec 08, 2026` commit (P72-T6). |
| §7.98  | Datetime text is split by `parseDateTimeInput`: each split at a run of spaces or a `T` between digits is tried from the right and both halves must parse, so `2026-12-07 4:30 PM`, `2026-12-07T16:30` and `Dec 07, 2026, 4:30 PM` commit; `12:00 AM` is midnight and `12:00 PM` noon; a 12-hour marker with an hour outside 1 to 12 (`13:00 PM`) is rejected (P72-T7).                            |
| §7.99  | A key past `min` or `max` lands on the limit, announces it, and the next key still moves; also with a value outside the limits and in another `calendar` (P97-T1).                                                                                                                                                                                                                                |
| §7.100 | A step button at its limit is `aria-disabled`, keeps focus, moves nothing and repeats the limit; a year step stops at the limit (P97-T1).                                                                                                                                                                                                                                                         |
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

### Nunjucks-specific surface

| Test asserts                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ids are deterministic, derived from `name` / `id`, and identical across repeated renders (no counters, no randomness in the macro).                                     |
| Classes and attributes land on the root.                                                                                                                                |
| The macro is pure: renders no Intl-dependent content, touches no ambient document/storage state, and persists nothing.                                                  |
| Shortcuts are rendered as real buttons by the macro with no function involved.                                                                                          |
| `initDateTimePicker`'s `shortcuts` opt rebuilds the shortcuts container, taking over from the macro-rendered buttons.                                                   |
| Init-time `labels.invalid` / `labels.instructions` build the status region and instructions paragraph the macro did not render, fully wired (§4.2).                     |
| Init-time `labels.month` / `labels.year` / `labels.rangeLimit` build the selects and the limit line the macro did not render, in the same order around the grid (§4.2). |
| `nextDateTimePickerId` mints stable, incrementing, SSR-safe ids for a JS-built root.                                                                                    |
| `autoInit` wires every root on the page.                                                                                                                                |
| `initDateTimePicker` is inert on a missing or foreign root.                                                                                                             |
| The focus trap cycles `Tab` within the dialog.                                                                                                                          |
| Clicking outside the root closes the dialog without committing.                                                                                                         |
| `defaultFormatValue` and `dayLabel` are exported for a consumer composing their own `formatValue`.                                                                      |
| The `CALENDAR` glyph constant is a unicode escape, never a bare character in source.                                                                                    |

### Tooltip (tests `Tooltip 1`–`Tooltip 8`)

| Test asserts                                                                                                                                                                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Renders `.date-time-picker-tooltip` (`role="tooltip"`) as a sibling right after the icon button, holding the button's label, `hidden` at rest, and the button carries no `aria-describedby`.                                                                                                       |
| Pointer over the button shows it; leaving hides it.                                                                                                                                                                                                                                                |
| It stays visible while the pointer is over the tooltip itself.                                                                                                                                                                                                                                     |
| Keyboard focus on the button (`:focus-visible`) shows it; blur hides it; mouse-induced focus does not.                                                                                                                                                                                             |
| `Escape` on the button dismisses it without moving focus; re-entering shows it again.                                                                                                                                                                                                              |
| It is never shown while the dialog is open.                                                                                                                                                                                                                                                        |
| Initialising the same root twice replaces the first tooltip wiring rather than doubling it.                                                                                                                                                                                                        |
| Pointer hover shows the tooltip with focus elsewhere; Escape pressed on `document.body` or another element dismisses it (without `preventDefault`, without moving focus), and the document `keydown` listener exists only while the tooltip is visible (removed on hide, `destroy()` and re-init). |

## 8. Tracking

- Package directory: `lily-design-system-nunjucks-date-time-picker/` (top-level subproject; until 2026-10-10 inside `lily-design-system-nunjucks-helpers/`)
- Spec version: 0.1.0
- Created: 2026-07-28
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B (or
  contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;

---

Lily™ and Lily Design System™ are trademarks.

## Worldwide equity (P17-T1 to T3, ported from Svelte)

- `gregorian(locale)`, `normalizeDigits(text)` and `parseTimeInput(text, locale)` (locale now an optional second argument) are exported from the client runtime. `parseDateInput` normalises digits first.
- Every `Intl.DateTimeFormat` that labels the always-Gregorian grid goes through `gregorian(locale)`; `localeUsesHour12` does not, as in Svelte.
- The grid keydown handler reads direction from the DOM (`isRtl`), so a macro cannot decide it: this lives in the client only, like the rest of the Intl-dependent interior. No server-side (macro) change is needed, and there is no deviation from Svelte beyond `calendar` being deferred to P17-T1's planned option.
- `direction.ts` is a copy of `shared/direction.ts`, kept in step by `bin/sync-shared-modules`.

## Known limitations

- **Week numbers are ISO 8601 only.** `showWeekNumbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (`labels.week`) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.
