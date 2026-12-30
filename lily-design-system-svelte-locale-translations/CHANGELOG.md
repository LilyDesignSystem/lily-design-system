# Changelog — @lilydesignsystem/svelte-locale-translations

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Added:** `errorSummaryMessages(pack)`, the `ErrorSummary` heading; all 64 packs have the words, unreviewed drafts except English.

## 0.13.1 — 2026-12-29

- The code is unchanged from 0.13.0. Released straight to npm `latest`.

## 0.13.0 — 2026-12-29

- **Added** `sortableMessages(pack)` and `sortable.moveAnnouncement` for a polite status after a move in all 64 packs (P77-T2). The 63 translations outside English are unreviewed drafts.

## 0.12.0 — 2026-12-27

- **Added:** `savingEdit` and `saveFailed` (a field edit that is being saved, or was not) for the kanban board, calendar and Gantt chart, and `savingTitle` and `saveTitleFailed` for a kanban card's title, in all 64 packs (unreviewed drafts except English; tasks.md P89-T1b).
- **Added:** `savingEdit` and `saveFailed` (a cell edit that is being saved, or was not) and `hiddenSort` (what orders the rows while that column is hidden) for the data grid, with `columnMoveHint` and `columnMoveBlocked` (the keys that move a column, and that it cannot move further), in all 64 packs (unreviewed drafts except English; tasks.md P89-T1, P89-T2, P100-T3).

## 0.11.0 — 2026-12-24

- **Added:** words for `DateField`, `Combobox`, `FileUpload`, the password toggle and pagination in all 64 packs (unreviewed drafts except English), and the helpers `dateFieldMessages`, `comboboxMessages`, `fileUploadMessages`, `passwordToggleMessages` and `paginationMessages` (tasks.md P86-T11).
- **Added:** plural forms in the English pack ("1 row", "2 rows") and, as drafts, the Welsh one, and `pluralCategories`, each language's plural rules, in all 64 (tasks.md P87-T13). Code that reads a pack's JSON itself meets an object where a message has plural forms.
- **Fixed:** for Scots and Wu Chinese, which `Intl` has no plural rules for, the form no longer follows the machine's own language.

## 0.10.0 — 2026-12-18

- **Added:** `labelsFor(helper, pack, { formatNumber })`: the app writes the counts, positions and totals after the plural form is chosen from the number; a form may leave out `{count}` ("No matches") (the Roadmaps tracker, 2026-12-18).

## 0.9.0 — 2026-12-17

- **Added:** a `forms` section in all 64 packs (required and optional markers, the error prefix, Save, Cancel, Close and the character counter's words; unreviewed drafts except English) and the helpers `fieldMessages`, `recordEditorMessages`, `recordEditorDialogMessages` and `characterCounterMessages` (the Roadmaps tracker, 2026-12-16).
- **Changed:** a label built from a pack shares one `Intl.NumberFormat` and one `Intl.PluralRules` per locale, and compiles each plural form once, instead of making a formatter on every call (the Roadmaps tracker, 2026-12-16).
- **Fixed (the Roadmaps audit, 2026-12-16):** a plural message with several numbers ("{matches} of {total}") is chosen by the argument its spec marks with `#` (`searchAnnouncement`, `filterAnnouncement`, `pageStatus`, `pageAnnouncement`, `overLimit`), not always `other`; counts, pages and totals are written with `Intl.NumberFormat` for the pack's locale; `unknownPlaceholders` checks each plural branch.

## 0.8.0 — 2026-12-10

- **Added:** the filter's `undoClearAll` ("Undo") and `allRestored` ("Conditions restored") in all 64 label packs (tasks.md P48-T11); 63 are unreviewed drafts, like the rest.

## 0.7.0 — 2026-11-25

- The text-size names in ten label packs, still unreviewed (spec/label-packs, text-size names).
- The label packs hold the filter's summary and remove-all strings in all 64 languages (63 unreviewed drafts), for the filters 0.2.0.
- Released with `@lilydesignsystem/themes` 0.10.0.

## Earlier versions

0.1.0, 0.2.0, 0.3.0, 0.4.0, 0.5.0, 0.6.0: recorded only in the monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md), not here.

---

Lily™ and Lily Design System™ are trademarks.
