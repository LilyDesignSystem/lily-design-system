# Changelog — LilyDesignSystem.Blazor.LocaleTranslations

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

## 0.8.0 — 2026-12-29

- **Added** `LocaleTranslations.SortableMoveAnnouncement(locale)` and `sortable.moveAnnouncement` for a polite status after a move in all 64 packs (P77-T2). The 63 translations outside English are unreviewed drafts.

## 0.7.0 — 2026-12-27

- **Added:** `savingEdit` and `saveFailed` (a field edit that is being saved, or was not) for the kanban board, calendar and Gantt chart, and `savingTitle` and `saveTitleFailed` for a kanban card's title, in all 64 packs (unreviewed drafts except English; tasks.md P89-T1b).
- **Added:** `savingEdit` and `saveFailed` (a cell edit that is being saved, or was not) and `hiddenSort` (what orders the rows while that column is hidden) for the data grid, with `columnMoveHint` and `columnMoveBlocked` (the keys that move a column, and that it cannot move further), in all 64 packs (unreviewed drafts except English; tasks.md P89-T1, P89-T2, P100-T3).

## 0.6.0 — 2026-12-10

- **Added:** the filter's `undoClearAll` ("Undo") and `allRestored` ("Conditions restored") in all 64 label packs (tasks.md P48-T11); 63 are unreviewed drafts, like the rest.
- **Added:** words for date parts, search results, chosen files and the password toggle in all 64 packs' `forms` section (unreviewed drafts except English; tasks.md P86-T11).
- **Added:** plural forms in the English and Welsh packs, and `pluralCategories` in all 64 (tasks.md P87-T13). They need the `LabelPack` of the data-grid package released with them: an older one leaves those labels null.

## 0.5.0 — 2026-11-25

- The text-size names in ten label packs, still unreviewed (spec/label-packs, text-size names).
- The label packs hold the filter's summary and remove-all strings in all 64 languages (63 unreviewed drafts), for the filters (`LilyDesignSystem.Blazor.Filter` 0.3.0).

## Earlier versions

0.1.0, 0.2.0, 0.3.0, 0.4.0, 0.4.1: recorded only in the monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md), not here.

---

Lily™ and Lily Design System™ are trademarks.
