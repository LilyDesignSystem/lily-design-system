# Lily Design System™ — Solid DateTimePicker

A headless Solid 2.0 control for collecting a **date**, a **time**, or
**both**. A text field you can type into, plus an icon button that opens a
WAI-ARIA APG date-picker dialog with a full keyboard contract.

Ships zero CSS, zero icons, and zero hardcoded strings. Locale-correct by
construction: month names, weekday names, first day of week, numeric field
order, 12- vs 24-hour clock and AM/PM names all come from `Intl`.

Canonical contract: [spec/index.md](./spec/index.md). Ported from the
Svelte original at
[`lily-design-system-svelte-helpers/lily-design-system-svelte-date-time-picker/`](../lily-design-system-svelte-date-time-picker/),
which is canonical per `AGENTS/helpers.md`.

## Install

```bash
pnpm add @lilydesignsystem/solid-date-time-picker
```

`solid-js` and `@solidjs/web` 2.0 are peer dependencies. A Solid app resolves the package's `solid` export condition and compiles the source itself; other bundlers get `dist/index.js`.

## Use it

```tsx
import { createSignal } from "solid-js";
import DateTimePicker from "@lilydesignsystem/solid-date-time-picker";

const labels = {
  previousYear: "Previous year",
  previousMonth: "Previous month",
  previousWeek: "Previous week",
  previousDay: "Previous day",
  nextDay: "Next day",
  nextWeek: "Next week",
  nextMonth: "Next month",
  nextYear: "Next year",
  confirm: "OK",
  cancel: "Cancel",
};

export function AppointmentField() {
  const [appointment, setAppointment] = createSignal("");

  return (
    <>
      <label htmlFor="appointment">Appointment date</label>
      <DateTimePicker
        inputId="appointment"
        name="appointment"
        label="Choose an appointment date"
        locale="en-GB"
        value={appointment()}
        onChange={setAppointment}
        labels={labels}
      />
    </>
  );
}
```

`appointment` is now an ISO string: `"2026-03-15"`.

## Controlled or uncontrolled

Pass `value` + `onChange` (as above) to control it from your own state, or
omit `value` entirely and the component manages its own copy internally,
still reporting every change through `onChange`:

```tsx
<DateTimePicker
  label="Choose an appointment date"
  labels={labels}
  onChange={(iso) => console.log("committed:", iso)}
/>
```

This is the same `isControlled` convention `ThemePicker` and `LocalePicker`
use elsewhere in this catalog.

## The value is always ISO

| `mode`             | `value`              |
| ------------------ | -------------------- |
| `"date"` (default) | `"2026-03-15"`       |
| `"time"`           | `"09:30"`            |
| `"datetime"`       | `"2026-03-15T09:30"` |

Sortable as a string, unambiguous in every locale, and identical to what
`<input type="date">` posts — so you can swap the native control in or out
without touching your backend.

**No time zone is attached.** A date here is a civil date and a time is a
wall-clock time. If you need an instant, combine the value with a zone in
your own code, deliberately.

The time-zone select, when you show it, applies a zone as soon as it is
chosen: Cancel and `Escape` discard the pending date, not the zone.

## Everything it does

### Constrain what can be picked

```tsx
<DateTimePicker
  label={label}
  labels={labels}
  min="2026-03-01"
  max="2026-09-30"
  isDateDisabled={(iso) => weekdayOf(iso) === 0 || weekdayOf(iso) === 6}
/>
```

`min` / `max` are inclusive. `isDateDisabled` vetoes anything else — closed
days, fully-booked slots, bank holidays. Blocked days render
`aria-disabled="true"` (plus `data-disabled` for your CSS) rather than the
`disabled` attribute, so they stay focusable: the keyboard cursor can
cross them — a screen reader announces each as unavailable instead of
going silent — but they refuse selection.

A key or step button that would go past `min` or `max` stops on the limit, and
the step buttons that can go no further are `aria-disabled`. Say so with
`labels.rangeLimit`, which is shown in the dialog (class hook
`date-time-picker-limit`) and announced:

```tsx
const labels = {
  ...base,
  rangeLimit: (limit, date) =>
    `${format(date)} is the ${limit === "max" ? "last" : "first"} day you can choose`,
};
```

### Say what today is

The picker reads today from the device. Pass `today="2026-03-19"` when the
service's day can differ, such as a clinic in another time zone: it sets the
marked day, the month an empty picker opens on and the base of the shortcuts.

### Jump to a month or year

```tsx
<DateTimePicker
  label={label}
  labels={{ ...labels, month: "Month", year: "Year" }}
/>
```

Each label adds a native select above the grid, in the picker's own calendar
and limited by `min` and `max` (100 years each way where one is not given).
For a date a person knows by heart, such as a date of birth, typing it is
still quicker.

### Quick picks

```tsx
<DateTimePicker
  label={label}
  labels={labels}
  shortcuts={[
    { id: "today", label: "Today", days: 0 },
    { id: "week", label: "In 1 week", days: 7 },
    { id: "month", label: "In 1 month", months: 1 },
    { id: "review", label: "Review date", date: "2026-09-01" },
  ]}
/>
```

`months` uses calendar months, not 30 days — "+1 month" from 31 January is
28 February, not 2 March. A shortcut that resolves to a blocked date does
nothing rather than landing near it.

### Time, and date-and-time

```tsx
<DateTimePicker
  mode="datetime"
  minuteStep={15}
  label={label}
  labels={{ ...labels, hour: "Hour", minute: "Minute" }}
/>
```

In `"datetime"` mode a day click sets the pending date only — the user
still has a time to choose — so the dialog waits for Confirm. An
incomplete datetime is never committed.

### Week numbers

```tsx
<DateTimePicker
  label={label}
  labels={{ ...labels, week: "Wk" }}
  showWeekNumbers
/>
```

Real ISO-8601 week numbers, with the Thursday rule — so the week
containing 1 January 2021 is week 53, not week 1. The row's Thursday decides,
whatever day the week starts on. `labels.weekNumber` is a function that gives each cell its accessible name
("Week 12"); without it a screen reader says the bare number.

### Typing

The field accepts, in this order: ISO `2026-03-15`; a numeric form in the
locale's own field order (`03/04/2026` is 3 April in `en-GB`, 4 March in
`en-US`); and a written month (`27-Jun-2025`, `27 June 2025`, `Sept 5
2025`) matched against the locale's month names.

Text that will not parse — or that parses outside `min`/`max` — stays in
the field, sets `aria-invalid="true"`, and fires `onInvalidInput`. It is
never silently snapped to a nearby legal date. Supply `parseInput` to plug
in your own parser. `Escape` discards a pending edit and shows the
committed value again.

While the text is refused a form does not submit: the field fails native validation, and a `novalidate` form sends no
date at all, never the last committed one.

### Announce refusals, and explain the keyboard

Two optional labels make the control markedly better with a screen
reader; supply both:

```tsx
<DateTimePicker
  label={label}
  labels={{
    ...labels,
    invalid: "Enter a date like 21 3 2026",
    instructions: "Use the arrow keys to choose a date, Enter to select",
  }}
/>
```

`invalid` renders a `role="status"` live region (class hook
`date-time-picker-status`) that announces when typed text is refused, and
is wired to the field via `aria-errormessage` and `aria-describedby`.
Without it, `aria-invalid` flips silently. `instructions` renders keyboard
help inside the dialog (class hook `date-time-picker-instructions`) that
the dialog references via `aria-describedby`, so a screen reader speaks it
once on open — hide it visually with your own CSS if you prefer.

### Replace the glyph

```tsx
<DateTimePicker
  label={label}
  labels={labels}
>
  {({ open, display }) => (
    <>
      <MyCalendarIcon expanded={open} />
      <span class="screen-reader-span">{display}</span>
    </>
  )}
</DateTimePicker>
```

`children` is a render prop — it replaces the glyph inside the button, not
the dialog.

## Keyboard

**Field**: `Enter` resolves typed text. `Alt` + `↓` opens the dialog — the
same shortcut the native `<input type="date">` uses. `Escape` discards a
pending edit.

**Grid**: `←` `→` move a day; `↑` `↓` move a week; `Home` / `End` jump to
the ends of the week (respecting the locale's first weekday); `Page Up` /
`Page Down` page the month; add `Shift` to page the year; `Enter` / `Space`
select.

**Anywhere in the dialog**: `Escape` closes without committing; `Tab` and
`Shift+Tab` cycle inside the dialog. Closing returns focus to whichever
element opened the dialog — the button, or the field after `Alt` + `↓`.

## You must supply the CSS

The package is headless. Nothing positions the dialog for you — without
your CSS it renders in normal flow rather than as an overlay:

```css
.date-time-picker {
  position: relative;
}
.date-time-picker-dialog {
  position: absolute;
  z-index: 10;
  inset-inline-start: 0;
}
.date-time-picker-dialog[hidden] {
  display: none;
}
```

Class hooks: `date-time-picker`, `-field`, `-input`, `-button`, `-icon`,
`-status`, `-dialog`, `-instructions`, `-header`, `-previous-year`,
`-previous-month`, `-previous-week`, `-previous-day`, `-period`,
`-next-day`, `-next-week`, `-next-month`, `-next-year`, `-time-zone`,
`-time-zone-label`, `-time-zone-select`, `-calendar`,
`-weekday`, `-week-heading`, `-week`, `-day`, `-time`, `-time-label`,
`-hour`, `-minute`, `-meridiem`, `-shortcuts`, `-shortcut`, `-footer`,
`-clear`, `-cancel`, `-confirm`.

Day cells carry `data-today`, `data-outside`, `data-selected`,
`data-disabled`, and the root carries `data-mode`, so variants need no
extra classes.

## Server rendering

The component renders under SSR: nothing touches the DOM during render,
and every DOM read/write happens inside `createEffect`. Today is read after
mount, so a server and a client either side of midnight agree. Guide:
[AGENTS/ssr.md](./AGENTS/ssr.md).

## Should you use this at all?

Often, no. `<input type="date">` is smaller, better supported by assistive
technology, and gets the platform's own picker for free. Reach for this one
when you need what the native control cannot do: `isDateDisabled`,
shortcuts, week numbers, a consistent look across browsers, or a locale
that differs from the user's OS setting.

For a date the user knows by heart — a date of birth — use three separate
number fields instead. That is the NHS and GOV.UK guidance and it is right:
nobody wants to page a calendar back forty years.

## Related

- [`@lilydesignsystem/solid-theme-picker`](../lily-design-system-solid-theme-picker/)
- [`@lilydesignsystem/solid-locale-picker`](../lily-design-system-solid-locale-picker/)
- [`@lilydesignsystem/solid-text-size-picker`](../lily-design-system-solid-text-size-picker/)
- [`@lilydesignsystem/solid-share-picker`](../lily-design-system-solid-share-picker/)
- [`@lilydesignsystem/svelte-date-time-picker`](../lily-design-system-svelte-date-time-picker/) — the canonical original

## Tests

`npx vitest run` in this directory — 89 cases, one or more per §7 clause.

## License

MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B. Contact
joel@joelparkerhenderson.com for other terms.

## Known limitations

- **Week numbers are ISO 8601 only.** `showWeekNumbers` numbers weeks the ISO 8601 way: weeks start on Monday and week 1 is the week containing the year's first Thursday. Other systems are not available yet: the US, Canada and Japan number from a Sunday-first week containing 1 January, and some countries use a Saturday-first week. This is a documented gap against the worldwide target, not a decision; it is planned as `weekNumbering: "iso" | "us" | "locale"` (tasks.md P17-T4, worldwide audit (`spec/internationalization/worldwide-audit.md` in the monorepo) finding 4). Until then, leave week numbers off for an audience that does not use ISO weeks, or compute them yourself and show them in your own markup.
- **The column header is yours.** The visible header (`labels.week`) and any accessible name for a week number are supplied by the app, never English defaults, so you can label the column "Wk", "KW" or "Week (ISO)" and make it clear which system is shown.

---

Lily™ and Lily Design System™ are trademarks.
