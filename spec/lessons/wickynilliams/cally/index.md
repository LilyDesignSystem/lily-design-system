# Lessons from Cally (planned work)

## Summary

A review on 2026-12-18 of [Cally](https://github.com/WickyNilliams/cally) 0.10.1 by Nick Williams: MIT-licensed calendar
web components (a single date, several dates, a range), built on Atomico. Its source, changelog, accessibility statement,
framework tests and issue list were read at commit `e810a0b` (2026-12-05); nothing was installed or run. It has 1,668 stars
and calls itself "less than 9KB min/gzip".

Cally does one thing: the month grid. It leaves the text field, the popup and the form value to the application. Lily's
`date-time-picker` starts from the typed field, and its `calendar` helper is a five-view calendar. Lily already has much of
what Cally offers, and some things it lacks: other calendar systems, required labels with no English fallback, typed dates,
times, and 64 label packs. In the `calendar` helper Lily also has limits that stop Previous and Next, an announcement at the
limit, several dates, and a `today` prop.

**The main lesson is about Lily's own consistency.** Cally puts limits, today and paging in one shared base, so its three
calendars cannot disagree. Lily's two helpers do: the `calendar` helper respects its limits when it pages, and the
`date-time-picker` did not, which left a keyboard user stuck (below).

The tasks are in [tasks.md](../../../../tasks.md#phase-97--lessons-from-cally-2026-12-18). Items 1 to 5 were built in Svelte on 2026-12-18; the other
catalogs follow.

## A defect found in Lily (fixed in Svelte on 2026-12-18)

**Paging past `min` or `max` strands the keyboard.** Reproduced on 2026-12-18 in `svelte-date-time-picker` (a jsdom test,
`min="2026-03-10"`, `max="2026-03-25"`):

| Key pressed               | Focus after it                   |
| ------------------------- | -------------------------------- |
| (on the last allowed day) | 25 March 2026                    |
| Page Down                 | 25 April 2026, which is disabled |
| Arrow Left                | 25 April 2026, no move           |
| Arrow Up                  | 25 April 2026, no move           |
| Home                      | 25 April 2026, no move           |
| Shift+Page Down           | 25 April 2027, further away      |

The month and year steps ignore the limits, and the arrow keys refuse any move that lands outside them, so from there every
arrow key is refused until the person pages back. Nothing says why, and the Next month button is not marked unavailable. The React, Vue,
Angular, Solid, Web Components, HTML and Nunjucks pickers have the same two functions by name, so they probably share it;
they and Blazor have not been tested.

Cally clamps instead: each key move becomes the nearest allowed date, and Previous and Next become `aria-disabled` once the
limit's month is on screen, so focus stays on the button.

## Advice

### Adopt

1. **Keep paging inside the limits (P97-T1).** Clamp every step to `min` and `max`, mark the header buttons
   `aria-disabled` at the limit (never `disabled`, which drops focus), and announce the limit with the consumer's words, as
   the `calendar` helper's `rangeLimit` does. First, because it is a defect.
2. **A `today` prop on the picker (P97-T2).** Cally and Lily's `calendar` both take one; `date-time-picker` always reads the
   device's clock. A clinic's today can differ from the device's when the person is travelling, and it decides the marked
   day and the shortcuts.
3. **A range without Shift (P97-T3).** In Lily's `calendar` a range needs Shift with the arrows or Shift+click, so it cannot be
   made by touch, and `calendar-range-picker` is only a labelled group. Cally takes two presses: the first day, then the
   last, in either order, with the range previewed between them. Add that as an option. Go further than Cally in three ways:
   say that the first day is chosen and what to do next, let Escape drop it, and let the consumer refuse a range that
   crosses an unavailable day (Cally accepts one).
4. **One way to number weekdays, before 1.0 (P97-T4).** Lily's picker has 0 for Sunday to 6 for Saturday; ISO 8601 and
   `Intl.Locale`'s week information have 1 for Monday to 7 for Sunday. Cally 0.10.0 moved to ISO and deprecated 0. Lily
   takes both: 0 and 7 are Sunday wherever a consumer gives a weekday, for good, so nobody's code breaks at 1.0. The picker's grid
   already drew 7 correctly; `calendar`'s `weekendDays` and `gantt-chart`'s `weekends` did not mark it, and now do.
5. **Week numbers that say "week" (P97-T5).** Cally's accessibility statement records that screen readers read the number
   alone ("1, January 4th"). The `calendar` helper already took `messages.weekNumber(week)` for the row header's name; the
   picker did not, and now does. Building it found a second defect: with weeks starting on Sunday or Saturday, the picker showed
   each row the number of the week before. Still to check with screen readers.

### Consider later

6. **Month and year selects (P97-T6).** Cally offers them in place of the heading; Lily's header has eight step buttons, and a
   date years away takes many presses. Native selects would help, limited by `min` and `max`. For a date a person knows by
   heart, such as a date of birth, typing it in `date-field` is still better.
7. **Several months side by side.** Useful for a range that crosses a month end; wait for an adopter, after P97-T3.
8. **Known failures written as tests.** Cally runs one shared suite in React, Vue and Svelte against the packed package, and
   a known failure is a test expected to fail, so fixing it is noticed. `bin/smoke-packages` already packs Lily's packages;
   the expected-failure habit is worth copying when a port has a recorded gap.

### Ask screen-reader users (P97-T7)

- **A plain table or a grid.** Cally uses a `<table>` of buttons with `aria-pressed` and no `role="grid"`, so table reading
  commands keep working. Lily follows the ARIA Authoring Practices: a `grid` in a dialog. Keep the grid, and compare both in
  the planned screen-reader sessions before changing it.
- **A dash between dates.** Cally records that JAWS says "April en dash June 2024", and that NVDA and VoiceOver say nothing
  for the dash. Anywhere Lily speaks a range, prefer the consumer's words ("to") to `formatRange` output.

### Decline

- **Cally as a dependency.** It brings Atomico, shadow DOM styled through CSS parts, a Gregorian-only grid and a
  pre-1.0 API, where Lily has one set of class hooks and its own civil-date code.
- **English fallbacks.** Cally falls back to "Previous", "Next", "Month", "Year" and "Week"; Lily requires the consumer's words.
- **A default first day of Monday.** Lily takes it from the locale, which is right for more of the world.
- **`Date` objects in events.** Cally's own issue #133 asks to stop exposing them; Lily's callbacks already carry ISO strings.
- **Ignoring the year in a day's name.** Cally names a day "19 April"; Lily says the weekday and the year as well.

## Sources

- https://github.com/WickyNilliams/cally at `e810a0b` (read 2026-12-18): `src/`, `CHANGELOG.md`, `README.md`,
  `tests/frameworks/`, `docs/src/pages/accessibility.astro` (its screen-reader tests are dated April 2024)
- Its issues, through the GitHub API, the same day: #84, #103, #124, #133, #137
- Lily: `lily-design-system-svelte-date-time-picker/DateTimePicker.svelte`, `lily-design-system-svelte-calendar/CalendarView.svelte`

---

Lily™ and Lily Design System™ are trademarks.
