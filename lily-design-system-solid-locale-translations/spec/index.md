# Solid locale translations — specification

`@lilydesignsystem/solid-locale-translations` 0.1.0 (2026-11-18). A per-framework copy of `@lilydesignsystem/locale-translations`, so a developer picks the package named for their framework.

1. Every pack is importable as `@lilydesignsystem/solid-locale-translations/<locale>` (JSON), all 64 at one level.
2. Each pack states `locale`, `reviewed`, `direction`, `endonym` and `exonyms`.
3. `labelsFor(helper, pack)` returns a ready `labels` for the Solid helpers (`data-grid`, `kanban-board`, `calendar`, `gantt-chart`, `filter`).
4. The files are byte-identical copies of `shared/` (`bin/sync-shared-modules --check`).
5. Tests: `label-pack.test.ts` build every label from every pack.

## Sortable lists

`sortableMessages(pack).moveAnnouncement` formats `sortable.moveAnnouncement` with the item's name, its one-based position
and the list length. The app writes the result to a polite status region after each successful move.
