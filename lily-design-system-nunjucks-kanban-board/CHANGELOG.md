# Changelog — KanbanBoard (Nunjucks)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 0.9.2 — 2026-12-29

- The code is unchanged from 0.9.1. Released straight to npm `latest`.

## 0.9.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.9.0 — 2026-12-27

- **Added:** a save that can fail. `onFieldEdit` and `onTitleEdit` may return a promise; the field is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and says so (`labels.savingEdit`, `labels.saveFailed`, and for a title `labels.savingTitle` and `labels.saveTitleFailed`; tasks.md P89-T1b).
- **Changed:** a callback that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Fixed:** after an edit, a select field showed and announced its option's id instead of its label, and a formatted number or date lost its format (P89-T1b).
- **Fixed:** a click on another field or button while a field or title is being edited was lost: saving on the press moved or redrew the control before the button was released. The edit is saved when the click arrives, just before the control acts (tasks.md P89-T1c).

## 0.8.6 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.8.5 — 2026-12-24

- **Fixed:** undo and redo changed a field on a card locked since the edit. The step is now dropped, and `labels.fieldUndoSkipped` announced when given (tasks.md P98-T5).

## 0.8.4 — 2026-12-10

- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).

## 0.8.3 — 2026-11-06

- Depends on `nunjucks-headless` ^0.8.0.

## 0.8.2 — 2026-11-05

- Depends on `nunjucks-headless` ^0.7.0.

## 0.8.1 — 2026-10-18

- No code change; the version follows the other catalogs, whose card cell no longer carries a title-only `aria-label`. This catalog already named the cell by its content.

## 0.8.0 — 2026-10-18

- Added the `showSearchLabel` and `fieldLayout` macro parameters and the `allowLaneChange` client option; the client `canMove` also receives the lane id the card would land in (third argument); `allowLaneChange: false` refuses every cross-lane drop; `showSearchLabel` shows `labels.search` as visible text tied to the search field (WCAG 2.5.3); `fieldLayout: "compact"` sets `data-field-layout="compact"` on the root. Ported from the Svelte package.
- Works with the label packs: `nunjucksLabelsFor()` gives the macro `labels` and the client option `labels`.
- In-place card title editing: the macro param `editableTitles`, the client option `onTitleEdit` and the `titleedit` event (double-click a title, or F2 on the card; Enter or leaving the field commits, Escape cancels, an empty title is refused; not for linked or locked cards). Labels `titleEditor` and `titleEditAnnouncement`.

## 0.7.0 — 2026-10-17

- Added search: `labels.search` renders a field that keeps the cards by title, subtitle, badges and field text; every typed word must appear (any order), ignoring case and diacritics; matches are marked with `<mark class="mark kanban-board-match">`; `labels.searchAnnouncement` announces the count; Escape clears.
- Added PageUp / PageDown, type-ahead on card titles in the focused column, and right-to-left arrow keys (`isRtl`, `logicalKey`; `gridMove` from `shared/`).
- Added copy to the clipboard: `labels.copy` renders a button that puts the export (header row first, tab-separated) on the clipboard; `labels.copyAnnouncement`, `labels.copyFailed`, the client option `onCopy({ text, rowCount })` (return `false` to take over) and the `copy` event.
- Added field `validate` (the editor stays open with `aria-invalid`; `labels.editRefused` announces the reason) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) reported through `onFieldEdit` and the `fieldedit` event; `labels.fieldUndoAnnouncement` / `fieldRedoAnnouncement`.
- Added a live drop cue: a card dragged over a cell its `canMove`, `allowedColumns` or strict WIP limit would refuse puts `data-drop-blocked` on the cell (not `data-drop-target`) and the browser shows its not-allowed cursor.
- Not yet ported from the Svelte package: the headless `SearchInput` / `Mark` composition (the client builds the same markup by hand), filter.
- The pure modules come from `shared/` (`bin/sync-shared-modules`).

## 0.6.0 — 2026-10-16

- Added typed card fields (`fields`, `card.values`, `locale`) using the data grid's cell types, shown under the title.
- Added inline field editing (the macro's `editableFields`; the client option `onFieldEdit` reports each edit): click a value or press F2; typed editors, Enter/Escape, IME-safe, refused when invalid for the type, announced.
- Added export to CSV, TSV and Excel (`labels.exportCsv` etc., `labels.exportHeaders`, `exportScope`, `exportFilename`, `onExport`); the export is dependency-free and defuses formula text.

## 0.5.0 — 2026-10-16

- Added collapsible swimlanes, ported from the Svelte 0.5.0: macro `collapsedLanes` (ids) renders those lanes' header rows with their card rows `hidden`; `labels.collapseLane` / `labels.expandLane` (templates with `{lane}`) gate a `.kanban-board-lane-toggle` button (`aria-expanded`) and `labels.laneCount` (`{lane}`, `{count}`) a visible `.kanban-board-lane-count` that follows the search. Client: `onLaneCollapseChange(ids)`, a `lanecollapsechange` event and `collapsedLanes()` on the controller. Arrow keys now step over hidden rows. The lane title is wrapped in `.kanban-board-lane-title`.

## 0.4.0 — 2026-10-15

- Added multi-select (`selectable`, `selected`, selection-change callback; Ctrl/Cmd+click or `x`; moving one selected card moves the group), undo (`undoable`, Ctrl/Cmd+Z, `labels.undo`), column reordering (`movableColumns`, `columnOrder`; drag a header or Alt+Shift+ArrowLeft/Right), swimlanes (`lanes`, `card.laneId`; lane id as the fourth `onMove` argument), a drag preview (`dragPreviewText`, `data-dragging`) and virtualization (`virtualize`), ported from the Svelte 0.4.0.

## 0.3.0 — 2026-10-14

- Added collapsible columns, per-column add-card buttons and hard WIP limits (`strictLimit`), ported from the Svelte 0.3.0.
- Added `filter` and `compare`, drop position and in-column drag reorder, locked cards, Alt+ArrowLeft/Right column move and `cardAttrs`, plus the consumer-requested capabilities (card `subtitle` / `badges` / `href` and a card slot, `card.flag` / `column.flag` / `column.accent`, `allowedColumns`, async move with a pending state and rollback, column header and footer slots, `labels.emptyColumn`, board `search`), ported from the Svelte 0.3.0.

## 0.2.0 — 2026-10-14

- Added `readonly`, `canMove` (with `labels.moveBlocked`) and within-column reorder (Alt+ArrowUp/Down fires `onReorder`, with `labels.reorderAnnouncement`), ported from the Svelte 0.2.0.

## Unreleased — 2026-10-11

- **Added:** count labels may be plural forms, as a label pack gives them, chosen with `labels.pluralCategories` (tasks.md P87-T13). The 2026-12-18 label packs need this version.
  Fixed: keys in an open move menu no longer reach the grid; clicking a cell moves the cursor; the tab stop survives the board shrinking; choosing or dropping on a card's own
  column is not a move; without `labels.moveButton` no unnamed button renders and the menu is named by the card. See the
  repository CHANGELOG (2026-10-11) and `spec/index.md` §8.

## 0.1.0 — 2026-09-22

Initial release. Ports `@lilydesignsystem/svelte-kanban-board`
(proposed 2026-09-21) to this catalog's macro + client.js
architecture: a keyboard-and-pointer-accessible kanban board with
WAI-ARIA APG Grid roving-tabindex keyboard navigation, a per-card
"Move to…" menu (composed from `@lilydesignsystem/nunjucks-listbox-
behavior`), WIP-limit warnings, derived card counts, and `aria-live`
move announcements. Composes `@lilydesignsystem/nunjucks-headless`'s
kanban-table macro family unmodified. No other framework catalog's
port is affected by this release.
