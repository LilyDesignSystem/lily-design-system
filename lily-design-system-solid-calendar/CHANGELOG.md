# Changelog — @lilydesignsystem/solid-calendar

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).

## 0.2.3 — 2026-12-29

- The code is unchanged from 0.2.2. Released straight to npm `latest`.

## 0.2.2 — 2026-12-29

- Event placement now expands long events only over the displayed days. Invalid dates no longer stall event or agenda rendering. Exports skip invalid spans and preserve the original dates of overlapping events.

## 0.2.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.2.0 — 2026-12-27

- **Added:** a save that can fail. `onFieldEdit` may return a promise; the field is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and says so (`labels.savingEdit`, `labels.saveFailed`; tasks.md P89-T1b).
- **Changed:** a callback that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Fixed:** when `events` changed while a field was being edited, the editor lost keyboard focus.
- **Fixed:** an accepted field edit is announced as it is shown, not as it is stored: `labels.editAnnouncement` gets the option's label ("Bo", not its id "b") and a value with its own format (tasks.md P89-T1d).
- **Fixed:** a click on another field or button while a field is being edited was lost: saving on the press moved or redrew the control before the button was released. The edit is saved when the click arrives, just before the control acts (tasks.md P89-T1c).
- **Fixed:** new `events` or `eventFields` no longer drop keyboard focus from an event or a field's button. An event redraws only what changed (tasks.md P89-T1i).

## 0.1.3 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.1.2 — 2026-12-24

- **Fixed:** undo and redo overwrote a field someone else had changed since the edit, wrote to one that could no longer be edited, and reported an edit for a event that was gone. Such a step is now dropped, and `labels.undoSkipped` announced when given (tasks.md P98-T5).

## 0.1.1 — 2026-12-10

- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).
- **Fixed:** `onViewChange`, `onAnchorDateChange`, `onSelectedDateChange`, `onSelectedDatesChange` and `onSelectedRangeChange` were declared and never called, so a calendar whose value the app holds could not change (tasks.md P97-T13).
- **Added:** `selectionMode="range"`: a date range in two presses, by touch, mouse or keyboard, with no Shift, in either order, previewed between (`data-range-preview`). `labels.rangeStartAnnouncement(date)` says the first end is chosen; Escape drops it. `isRangeAllowed(start, end)` refuses a range in every way of making one, and `labels.rangeRefused(start, end)` says so (tasks.md P97-T3).
- **Fixed:** `weekendDays` takes 7 for Sunday, as `Intl`'s week information and ISO 8601 number it; `[6, 7]` had marked Saturday only (P97-T4).
- **Fixed:** `aria-selected` follows the choice, not the keyboard cursor. A screen reader was told the cursor's day was chosen, and in `"multiple"` mode none of the chosen days; the themes filled the cursor's day to match. Now the picked day, days or range is selected and filled, the cursor has only the tab stop and the focus ring, and a grid where several days can be chosen is `aria-multiselectable`. CSS that used `[aria-selected]` to find the cursor should use `[tabindex="0"]` (tasks.md P97-T8).

## 0.1.0 — 2026-11-18

- First release. The Solid port of the Svelte helper. Solid calendar: a week, four-week and month calendar composing the headless CalendarTable family plus the sibling date-time-picker's civil-date arithmetic. Headless, SSR-safe, no CSS.

---

Lily™ and Lily Design System™ are trademarks.
