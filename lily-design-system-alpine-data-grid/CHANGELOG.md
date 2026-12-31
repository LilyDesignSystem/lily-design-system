# Changelog

This subproject is a directory of the canonical Lily Design System™ monorepo,
and does not keep a separate change history.

**The canonical changelog is
[CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md).** It records every change to
this subproject, with reasoning, alongside the rest of the system.

Release highlights and project news: [NEWS.md](NEWS.md).

---

Lily™ and Lily Design System™ are trademarks.

## 0.3.0 — 2026-12-31

- **Added:** the snippet runs on `@alpinejs/csp`, Alpine's build for a policy without `'unsafe-eval'`: the select-all state, the column list and `aria-describedby` come from the plugin (`showMixed`, `hidableColumns`, `describedBy`, `settle`). Paste the new `snippet.html` together with this version; the old snippet still works. How to pass the options: [Content Security Policy](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/content-security-policy.md) (tasks.md P108-T4).

## 0.2.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.2.0 — 2026-12-27

- **Added:** server mode. `processing: "server"` shows `rows` as your server filtered, sorted and paged them, and `totalRows` sets the pager and `aria-rowcount`. The grid still fetches nothing (tasks.md P88-T1b).
- **Added:** the `lily:filter` event, `busy` (`aria-busy`), and the row count as a third argument of `labels.pageStatus`.
- **Changed:** `lily:page` is also sent when a sort or search goes back to the first page.
- **Fixed:** `aria-rowindex` started again at 2 on every page. Paste the new `snippet.html` to get this and server mode.
- **Fixed:** Exporting or copying the selected rows takes every selected row, including rows a filter hides.
- **Added:** `hold()`, `release()` and `pendingRows` keep rows in place while they are updated.
- **Added:** `labels.hiddenSort` says what orders the rows when that column is hidden; `labels.selectionAnnouncement` announces the selection.
- **Added:** `selectAllScope`, and `labels.selectAll` as a function of the row count.
- **Added:** `applyRowChanges` applies a batch of row changes and reports what it skipped.

## 0.1.1 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Column ordering now ranks each ID once and retains the first occurrence of duplicate IDs.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.1.0 — 2026-12-16

- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).
