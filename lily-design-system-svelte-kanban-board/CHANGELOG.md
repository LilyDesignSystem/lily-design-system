# Changelog — KanbanBoard (Svelte)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

## 0.10.3 — 2026-12-29

- The code is unchanged from 0.10.2. Released straight to npm `latest`.

## 0.10.2 — 2026-12-29

- Moving selected cards into a column with a strict work-in-progress limit now fills the remaining spaces even when the first move is still saving.

## 0.10.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.10.0 — 2026-12-27

- **Added:** a save that can fail. `onFieldEdit` and `onTitleEdit` may return a promise; the field is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and says so (`messages.savingEdit`, `messages.saveFailed`, and for a title `messages.savingTitle` and `messages.saveTitleFailed`; tasks.md P89-T1b).
- **Changed:** a callback that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Fixed:** in Chromium, Tab from one field's editor to the next closed the next one at once and lost the focus.
- **Fixed:** the field that Tab opens after an edit starts from its value now. It started from the value it had before that edit, so a change the save itself made could be written over.
- **Added:** a development warning when `labels` is passed: the prop is now `messages`. It used to land on the root element in silence.
- **Fixed:** the warning about a missing Move button names `messages.moveButton`, not the old `labels.moveButton`.
- **Fixed:** an accepted field edit is announced as it is shown, not as it is stored: `messages.editAnnouncement` gets the option's label ("Bo", not its id "b") and a value with its own format (tasks.md P89-T1d).
- **Fixed:** a click on another field or button while a field or title is being edited was lost: saving on the press moved or redrew the control before the button was released. The edit is saved when the click arrives, just before the control acts (tasks.md P89-T1c).

## 0.9.2 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.9.1 — 2026-12-24

- **Fixed:** undo and redo overwrote a field someone else had changed since the edit, wrote to one that could no longer be edited, and reported an edit for a card that was gone. Such a step is now dropped, and `messages.fieldUndoSkipped` announced when given (tasks.md P98-T5).
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).

## 0.9.0 — 2026-12-16

- **Breaking:** the `labels` prop is renamed `messages`, and its type `KanbanLabels` → `KanbanMessages` (tasks.md P87-T5). The words a component shows are messages in ICU, FormatJS and Paraglide terms, and `labels` read as visible labels only. No alias: change `labels={…}` to `messages={…}`.
- **Breaking:** `nextKanbanBoardId()` is removed (deprecated in the previous release). Ids come from `$props.id()`; pass `id` where a fixed one is needed (P87-T4).
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.8.5 — 2026-12-15

- **Fixed:** `KanbanBoard`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1). The exported `next…Id()` function is deprecated and no longer used by the component.

## 0.8.4 — 2026-12-10

- Changed: the board's layout and move rules moved into `kanban-board-layout.ts`, a tested pure module shared with the other catalogs (tasks.md P12-T11); no change in behaviour.
- Fixed: the `.xlsx` export writes 1 January to 28 February 1900 one serial lower, so Excel shows the right day.
- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).

## 0.8.3 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## 0.8.2 — 2026-11-05

- Depends on `svelte-headless` ^0.7.0.

## 0.8.1 — 2026-10-18

- Fixed: a card's cell no longer carries an `aria-label` of the title alone. Its accessible name was the title while a sighted user also saw the subtitle, badges and fields (WCAG 2.5.3, label in name; reported against a waitlist board). The cell is now named by its content, so the name includes everything visible. `cardLabel` still drives the title text, the title editor and the announcements.

## 0.8.0 — 2026-10-18

- `canMove(card, toColumn, toLane?)` receives the swimlane the card would land in, so a rule can depend on the owner as well as the column. New `allowLaneChange` (default true): false refuses every cross-lane drop.
- `onTitleEdit` makes card titles editable in place (double-click, or F2 on a card): Enter or leaving the field commits, Escape cancels, an empty title is refused. Optional labels `titleEditor` and `titleEditAnnouncement`. Not for linked cards or the `card` snippet.
- `showSearchLabel` shows `labels.search` as visible text beside the search field (`.kanban-board-search-label`).
- `fieldLayout="compact"` sets `data-field-layout="compact"` on the board for CSS.
- `svelte-headless` is now a peer dependency (`>=0.4.0 <1.0.0`), tested on 0.5.0.

## 0.7.0 — 2026-10-17

- Now composed from the headless layer: the search field is the headless `SearchInput` and a match is the headless `Mark` (the `search-input` / `mark` base classes join the existing `*-search` / `*-match` hooks, so the 57 themes style them too). Keyboard movement (arrows, Home/End, page keys, right-to-left) comes from the shared `grid-navigation` module.
- Added a live drop cue (`data-drop-target` / `data-drop-blocked`, a not-allowed cursor for a refused drop) and right-to-left arrow keys (`isRtl`, `logicalKey`); every label confirmed overridable.
- Added field `validate` (with `aria-invalid` and `labels.editRefused`) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `onFieldEdit`.
- Added PageUp / PageDown and type-ahead to the grid keyboard.
- Added copy to the clipboard (`labels.copy`, `copyAnnouncement`, `copyFailed`, `onCopy`; `toClipboardText`, `copyToClipboard`).
- Search: every word must appear (any order), ignoring case and diacritics; typed field text is searched; matches are highlighted with `<mark>` (not in the data grid's cells); `labels.searchAnnouncement(matches, total)`; Escape clears.

## 0.6.0 — 2026-10-16

- Added typed card fields (`fields`, `card.values`, `locale`) using the data grid's cell types, shown under the title.
- Added inline field editing (`onFieldEdit`): click a value or press F2; typed editors, Enter/Escape, IME-safe, refused when invalid for the type, announced.
- Added export to CSV, TSV and Excel (`labels.exportCsv` etc., `labels.exportHeaders`, `exportScope`, `exportFilename`, `onExport`); the export is dependency-free and defuses formula text.
- Selection and row lookup are O(1) per cell.

## 0.5.0 — 2026-10-16

- Added collapsible swimlanes: `collapsedLanes` (bindable); `labels.collapseLane(lane, collapsed)` gates a toggle with `aria-expanded` in the lane header; a collapsed lane keeps its header and renders no card rows; `labels.laneCount(lane, count)` shows the lane's card count. The lane title is now wrapped in `.kanban-board-lane-title`.

## 0.4.0 — 2026-10-14

- Added the boards' remaining gaps: multi-select (`selectable`, bindable `selected`, `onSelectionChange`: Ctrl/Cmd+click or the `x` key; moving one
  selected card moves them all together, honouring locks, vetoes and hard WIP limits; `labels.moveManyAnnouncement`), undo (`undoable`;
  Ctrl/Cmd+Z and a `labels.undo` button take back the last move or group, through `onMove`), column reordering (`movableColumns`, bindable
  `columnOrder`, `onColumnOrderChange`: drag a header or Alt+Shift+ArrowLeft/Right; `labels.columnMoveAnnouncement`), swimlanes (`lanes`,
  `card.laneId`; a drop into another lane's cell passes the lane id to `onMove` as its fourth argument), a drag preview
  (`dragPreviewText`, `data-dragging`) and virtualization (`virtualize: { rowHeight, height, overscan? }` renders only the rows in view).
  Not built: a card editor (Lily ships no form) and card-order persistence (the consumer's data).

## 0.3.0 — 2026-10-14

- Added collapsible columns (`collapsedColumns`, bindable; `labels.collapseColumn` gates a toggle with `aria-expanded`; a
  collapsed column keeps its header and count but shows no cards), per-column add-card buttons (`labels.addCard`, `onAddCard`;
  none when read-only) and hard WIP limits (`column.strictLimit` refuses moves into a full column, announced via `moveBlocked`).
- Added `filter` and `compare` (hide and order cards; counts and WIP limits still use every card; `data-hidden-count`), drag-and-drop
  drop position (`onMove`'s optional third argument; dropping on a card of the same column calls `onReorder`; `data-drop-target`),
  locked cards (`card.locked`, `data-locked`), Alt+ArrowLeft/Right to move a card to the neighbouring column, and `cardAttrs`.
- Added a `card` snippet and `subtitle`, `badges` and `href` card fields; `card.flag` / `column.flag` (visible text, `data-flag`, linked
  to the cell with `aria-describedby`); `column.accent` (`data-accent`); `allowedColumns(card)` (the move menu and drops offer only
  valid columns); `card.draggable`; an async `onMove` (the card moves at once with `data-pending` / `aria-busy` and goes back on
  rejection: `labels.movePending`, `labels.moveFailed`, `onMoveError`); `columnHeader` / `columnFooter` snippets; `labels.emptyColumn`;
  and a board-level `search` (`labels.search` gates the field; `searchText`).

## 0.2.0 — 2026-10-14

- Added `readonly`, `canMove` (with `labels.moveBlocked`) and
  within-column reorder: Alt+ArrowUp/Down fires the new `onReorder`
  (with `labels.reorderAnnouncement`).
- SVAR Svelte Kanban survey and ranked next ideas: spec §11.

## 0.8.1 — 2026-10-18 — 2026-10-11

Fixed: keys in an open move menu no longer reach the grid; focus and the roving cursor follow a moved card to its new
column; clicking a cell moves the cursor; the tab stop survives the board shrinking; choosing or dropping on a card's own
column is not a move; without `labels.moveButton` no unnamed button renders and the menu is named by the card. See the
repository CHANGELOG (2026-10-11) and `spec/index.md` §8.

## 0.1.0 — 2026-09-22

Initial release. Proposed and specced in
[spec/helpers/index.md § kanban-board contract](../spec/helpers/index.md),
then implemented here as the canonical (and, for now, only) catalog.
Composes `@lilydesignsystem/svelte-headless`'s `KanbanTable` family
(structural) and `IconButton`/`Listbox` (the per-card "Move to…"
action-menu trigger and popup) rather than duplicating either. Ships
pointer drag-and-drop between columns and, independently, a
keyboard-accessible move menu — per WCAG 2.5.7 and the Atlassian
Pragmatic Drag and Drop accessibility research cited in the spec, the
keyboard path is the action-menu, not arrow-key dragging. Also ships
WIP limits with a warning state, derived card counts, and `aria-live`
move announcements. Drag-preview rendering, virtualization, undo/redo,
column reordering, swimlanes, card selection/bulk-move, search/filter,
and collapsible columns are documented v1 non-goals, not gaps — see
spec/index.md §9.

---

Lily™ and Lily Design System™ are trademarks.
