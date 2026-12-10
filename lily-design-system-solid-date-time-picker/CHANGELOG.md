# Changelog — @lilydesignsystem/solid-date-time-picker

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## 0.1.1 — 2026-12-10

- Fixed: a year below 100 was read as 19xx by the day arithmetic, weekday and month length (`addDays("0099-01-01", 1)` gave 1999) (tasks.md P65-T22).

## 0.1.0 — 2026-11-18

- First release. The Solid port of the Svelte helper. Solid 19 date and time picker.

---

Lily™ and Lily Design System™ are trademarks.
