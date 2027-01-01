# Changelog — @lilydesignsystem/solid-date-time-picker

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.1.5 — 2026-12-29

- The code is unchanged from 0.1.4. Released straight to npm `latest`.

## 0.1.4 — 2026-12-27

- **Fixed:** Keyboard navigation now leaves browser shortcuts and input method composition alone. Alt+Down still opens the picker from the field.

## 0.1.3 — 2026-12-25

- **Fixed:** Recheck pending dates when validation rules change. Closing a picker that becomes read-only or disabled prevents an open dialog from committing changes.
- **Fixed:** A cancelled form reset no longer erases an earlier accepted reset.

## 0.1.2 — 2026-12-24

- **Fixed:** a form that skips native validation (`novalidate`), or a `FormData` built by script, sent the last committed date while the field showed a refused one, and the old date while a new one was being typed. The hidden inputs now follow the field, and send nothing while its text is refused (tasks.md P98-T2).
- **Fixed:** Confirm committed today when every day was blocked, or when the first allowed day was more than a year away, and a day blocked after it was chosen. It is now `aria-disabled` and commits nothing; a distant limit is the day offered (tasks.md P98-T3).
- **Fixed:** Enter and Escape pressed while an input method composes (Japanese, Chinese, Korean) no longer commit or discard the text (tasks.md P98-T12).

## 0.1.1 — 2026-12-10

- Fixed: a year below 100 was read as 19xx by the day arithmetic, weekday and month length (`addDays("0099-01-01", 1)` gave 1999) (tasks.md P65-T22).
- **Fixed:** Tab left the open dialog in Safari, which skips buttons and so never stopped on the last one, where the focus trap waited. Every Tab is now moved by the picker, in order, to every control, whatever the browser would skip (tasks.md P97-T12).
- **Fixed:** paging past `min` or `max` (Page Up, Page Down, with Shift, or the month and year buttons) left every arrow key dead, because the arrow keys refused any day outside the limits. Every move now stops on the limit (tasks.md P97-T1).
- **Fixed:** with `showWeekNumbers` and a week that starts on Sunday or Saturday, each row showed the week before's number. The row's Thursday now decides, as ISO 8601 says (P97-T5).
- **Added:** step buttons that can go no further are `aria-disabled`; `labels.rangeLimit(limit, date)` is shown and announced at a limit (`.date-time-picker-limit`) (P97-T1).
- **Added:** `labels.month` and `labels.year`: a native select for each, so a date years away is two choices (`.date-time-picker-month-year`) (P97-T6).
- **Added:** `today`, the service's own date, for the marked day, the opening month and the shortcuts (P97-T2).
- **Added:** `labels.weekNumber(week)`, the accessible name of a week cell (P97-T5). `firstDayOfWeek` documents and tests 7 as Sunday beside 0 (P97-T4).

## 0.1.0 — 2026-11-18

- First release. The Solid port of the Svelte helper. Solid 19 date and time picker.

---

Lily™ and Lily Design System™ are trademarks.
