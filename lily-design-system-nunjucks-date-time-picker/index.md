# Lily Design System — Nunjucks DateTimePicker

A headless date/time-picking form control for Nunjucks 3: a text field
plus an icon button (📅) that opens a WAI-ARIA APG **Date Picker
Dialog** — a month grid with a full keyboard contract, optional
hour/minute/meridiem selects, and optional shortcut buttons.

Ships zero CSS and zero JavaScript dependencies beyond `Intl` and the
DOM. Locale-correct by construction: month names, weekday names, first
day of week, numeric field order, and the 12- vs 24-hour clock all come
from `Intl`, never from a baked-in table.

- Specification: [spec/index.md](./spec/index.md)
- Accessibility tradeoffs: [docs/accessibility.md](./docs/accessibility.md)
- Examples: [examples/](./examples/)

## The hardest port in the catalog

Every other Nunjucks helper's macro renders complete (or nearly
complete) markup, and its `client.js` wires interaction onto it. This
control cannot work that way: its calendar grid, weekday headers,
period heading ("March 2026"), and hour/minute option lists all depend
on `Intl.DateTimeFormat` and civil-date arithmetic that a Nunjucks
template has no access to. So `date-time-picker.njk` renders only the
fixed chrome — the trigger, the header's navigation buttons, the
hour/minute `<label>`s, any shortcut buttons, and the footer — and
`date-time-picker.client.js` builds everything Intl-dependent, every
time the view changes. See [spec/index.md §3.2](./spec/index.md) for
the full account.

One consequence worth knowing up front: **unlike `share-picker`, this
control has no usable no-JS path.** Its calendar interior does not
exist in the server-rendered markup at all. See
[docs/accessibility.md](./docs/accessibility.md).

## Install

```sh
npm install @lilydesignsystem/nunjucks-date-time-picker
```

## Use

```njk
{% from "date-time-picker.njk" import dateTimePicker %}

{{ dateTimePicker({
    label: "Appointment date",
    labels: {
        previousYear: "Previous year",
        previousMonth: "Previous month",
        previousWeek: "Previous week",
        previousDay: "Previous day",
        nextDay: "Next day",
        nextWeek: "Next week",
        nextMonth: "Next month",
        nextYear: "Next year",
        confirm: "Confirm",
        cancel: "Cancel",
        clear: "Clear"
    },
    mode: "date",
    value: appointment.date,
    min: "2026-01-01"
}) }}
```

```html
<script type="module">
  import { autoInit } from "/js/date-time-picker.client.js";
  autoInit();
</script>
```

`autoInit()` wires every `date-time-picker` on the page. Every root
built by the macro works with `autoInit()` alone — you only reach for
`initDateTimePicker(root, opts)` directly when you need callbacks
(`onChange`, `onShortcut`, `onInvalidInput`), a real `isDateDisabled`
predicate, or a `formatValue` / `parseInput` override.

## The deviations from the canonical Svelte helper

The canonical helper — `@lilydesignsystem/svelte-date-time-picker` —
types four props as functions, plus one prop (`hour12`) whose rendering
depends on a runtime computation. A Nunjucks macro cannot call an
arbitrary JavaScript function, and cannot call `Intl` at all, so:

- **`isDateDisabled(isoDate) => boolean`** becomes `disabledDates`, an
  array of ISO date strings, in the macro. `initDateTimePicker`'s
  `isDateDisabled` option, if you supply one, **replaces** that list
  rather than combining with it — for a rule a finite list cannot
  express, like "no weekends".
- **`formatValue` / `parseInput`** have no macro-side equivalent at
  all — they are client-only concerns and pass straight through as
  `initDateTimePicker` options.
- **`hour12`**, resolved from `locale` via `Intl` when unset in the
  canonical helper, is resolved by `date-time-picker.client.js`
  instead: the macro never renders the meridiem select, and the client
  builds it only when the resolved clock turns out to be 12-hour.
- **`onChange` / `onShortcut` / `onInvalidInput`** pass straight
  through with no deviation.

`shortcuts` is **not** a deviation — it is plain data, so the macro
renders every shortcut as a real button up front.

Full rationale: [spec/index.md §3.4](./spec/index.md).

## API

### Macro parameters

| Key                                  | Type                         | Required | Default                              | Purpose                                                                                                                                |
| ------------------------------------ | ---------------------------- | -------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `label`                              | string                       | yes      | —                                    | Names both the trigger and the dialog.                                                                                                 |
| `labels`                             | object                       | yes      | —                                    | Every other user-facing string — see below.                                                                                            |
| `mode`                               | `"date"｜"time"｜"datetime"` | no       | `"date"`                             | What to collect.                                                                                                                       |
| `value`                              | string                       | no       | `""`                                 | Initial ISO value, rendered raw (unformatted) until hydration.                                                                         |
| `locale`                             | string                       | no       | —                                    | BCP 47 tag.                                                                                                                            |
| `min` / `max`                        | string                       | no       | —                                    | Inclusive ISO date bounds.                                                                                                             |
| `disabledDates`                      | array                        | no       | `[]`                                 | ISO date strings. See the deviations above.                                                                                            |
| `today`                              | string                       | no       | the device's date                    | Today's ISO date, when the service's own can differ: the marked day, the month an empty picker opens on and the base of the shortcuts. |
| `firstDayOfWeek`                     | number                       | no       | from `locale`                        | 0 or 7 = Sunday, 1 = Monday … 6 = Saturday.                                                                                            |
| `minuteStep`                         | number                       | no       | `1`                                  | Granularity of the minute select.                                                                                                      |
| `hour12`                             | boolean                      | no       | resolved from `locale` (client)      | 12-hour clock.                                                                                                                         |
| `showWeekNumbers`                    | boolean                      | no       | `false`                              | ISO-8601 week column. ISO 8601 only; see Known limitations.                                                                            |
| `shortcuts`                          | array                        | no       | `[]`                                 | `{id, label, days?, months?, date?}`.                                                                                                  |
| `confirmOnSelect`                    | boolean                      | no       | `mode === "date"`                    | Commit and close on day click.                                                                                                         |
| `name`                               | string                       | no       | `"date-time"`                        | `name` of the hidden input; also drives ids.                                                                                           |
| `timeZone`                           | string                       | no       | `""`                                 | Initial selected IANA zone, or `""` for none. Rides `{name}-time-zone` and `data-time-zone`.                                           |
| `timeZones`                          | array                        | no       | `Intl.supportedValuesOf("timeZone")` | Zones offered by the select (init opt).                                                                                                |
| `timeZoneLabels`                     | object                       | no       | `{}`                                 | Display text per zone id (init opt).                                                                                                   |
| `id`                                 | string                       | no       | `date-time-picker-{name}`            | Id prefix.                                                                                                                             |
| `inputId`                            | string                       | no       | `{id}-input`                         | Field id, for a consumer `<label for>`.                                                                                                |
| `describedBy`                        | string                       | no       | —                                    | Forwarded as `aria-describedby`.                                                                                                       |
| `placeholder`                        | string                       | no       | —                                    |                                                                                                                                        |
| `disabled` / `readonly` / `required` | boolean                      | no       | `false`                              |                                                                                                                                        |
| `classes`                            | string                       | no       | —                                    | Extra CSS classes on the root.                                                                                                         |
| `attributes`                         | object                       | no       | —                                    | Extra HTML attributes spread onto the root.                                                                                            |

`labels`:

```
{
  previousYear:  string  // required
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
  clear:         string  // optional -- gates the clear button
  timeZone:      string  // optional -- gates the time-zone select
  invalid:       string  // optional -- gates the invalid-input live region
  instructions:  string  // optional -- gates the dialog keyboard help
  month:         string  // optional -- the month select renders only when supplied
  year:          string  // optional -- the year select renders only when supplied
  weekNumber:    (week) => string         // optional, init opts only -- a week cell's accessible name
  rangeLimit:    (limit, date) => string  // optional, init opts only -- shown and announced at a limit ("min" | "max")
}
```

`invalid` and `instructions` gate announcements the same way `clear`
gates its button: without `invalid`, refused typed text flips
`aria-invalid` silently; without `instructions`, the dialog carries no
keyboard help. Supplying both is strongly recommended. When supplied,
`invalid` renders a `.date-time-picker-status` `role="status"` live
region after the field — present but empty while the field is valid,
filled with the message (and wired to the field via `aria-errormessage`
plus an appended `aria-describedby`) while it is not. `instructions`
renders a `.date-time-picker-instructions` paragraph as the dialog's
first child, referenced by the dialog's `aria-describedby` so a screen
reader speaks it once on open. Either can also arrive at init time via
`initDateTimePicker(root, { labels: {…} })`.

### `initDateTimePicker(root, opts?)`

```js
import { initDateTimePicker } from "@lilydesignsystem/nunjucks-date-time-picker";

initDateTimePicker(document.querySelector(".date-time-picker"), {
  locale: "en-GB",
  min: "2026-01-01",
  isDateDisabled(isoDate) {
    const day = new Date(isoDate + "T00:00:00Z").getUTCDay();
    return day === 0 || day === 6; // no weekends
  },
  onChange(value) {
    console.log("committed", value);
  },
});
```

Returns `{open, close, commit, clear, getValue, destroy}`.

### Behaviour worth knowing

- **Vetoed days are `aria-disabled`, not `disabled`.** Days outside
  `min`/`max` or vetoed by the disabled rule stay focusable, so the
  keyboard cursor can land on them and a screen reader announces them
  as unavailable; activation is simply refused. Style them with
  `[data-disabled]` or `[aria-disabled="true"]` — `:disabled` selectors
  on `.date-time-picker-day` will not match.
- **`Escape` in the field discards a pending typed edit**, restoring
  the committed display and clearing `aria-invalid`, without
  committing anything. When nothing is pending the key is untouched.
- **Closing the dialog returns focus to whatever opened it** — the
  text field after `Alt`+`ArrowDown`, the trigger button after a
  click. Clicking anything outside the dialog (including the
  component's own text field) closes it without moving focus.
- **Header paging keeps focus on the header button**, so "next month"
  can be activated repeatedly; grid `PageUp`/`PageDown` carries focus
  with the cursor.

While the text is refused a form does not submit: the field fails native validation, and a `novalidate` form sends no
date at all, never the last committed one.

### Stop at the limits, and say so

A key or step button that would go past `min` or `max` stops on the limit, and
the step buttons that can go no further are `aria-disabled`. Say so with
`labels.rangeLimit`, which is shown in the dialog (class hook
`date-time-picker-limit`) and announced. It is a function, so it goes to the
client and not the macro, as `labels.weekNumber` does (the accessible name of
a week cell, such as "Week 12"):

```js
initDateTimePicker(root, {
  labels: {
    rangeLimit: (limit, date) =>
      `${format(date)} is the ${limit === "max" ? "last" : "first"} day you can choose`,
    weekNumber: (week) => `Week ${week}`,
  },
});
```

### Say what today is

The picker reads today from the device. Pass `today: "2026-03-19"` when the
service's day can differ, such as a clinic in another time zone: it sets the
marked day, the month an empty picker opens on and the base of the shortcuts.

### Jump to a month or year

```njk
{{ dateTimePicker({
  label: "Date of birth",
  labels: { month: "Month", year: "Year", … }
}) }}
```

Each label adds a native select above the grid, in the picker's own calendar
and limited by `min` and `max` (100 years each way where one is not given).
For a date a person knows by heart, such as a date of birth, typing it is
still quicker.

### Custom glyph

```njk
{% call dateTimePicker({label: "Appointment date", labels: labels}) %}
  <svg aria-hidden="true">…</svg>
{% endcall %}
```

Full API: [spec/index.md §4](./spec/index.md).

## Known limitations

- **Week numbers are ISO 8601 only.** `showWeekNumbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. The row's Thursday decides, whatever day the week starts on. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (`labels.week`) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.

---

Lily™ and Lily Design System™ are trademarks.
