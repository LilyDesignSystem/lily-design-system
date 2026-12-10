# Changelog — @lilydesignsystem/solid-kanban-board

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## 0.1.1 — 2026-12-10

- Changed: the board's layout and move rules moved into `kanban-board-layout.ts`, a tested pure module shared with the other catalogs (tasks.md P12-T11); no change in behaviour.
- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).

## 0.1.0 — 2026-11-18

- First release. The Solid port of the Svelte helper. Solid kanban board: composes the headless KanbanTable family plus IconButton/Listbox for a keyboard-accessible per-card move menu. Headless, SSR-safe, no CSS.

---

Lily™ and Lily Design System™ are trademarks.
