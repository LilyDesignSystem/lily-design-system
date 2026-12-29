# Changelog — KanbanBoard (React)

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
- **Fixed:** an accepted field edit is announced as it is shown, not as it is stored: `labels.editAnnouncement` gets the option's label ("Bo", not its id "b") and a value with its own format (tasks.md P89-T1d).
- **Fixed:** a click on another field or button while a field or title is being edited was lost: saving on the press moved or redrew the control before the button was released. The edit is saved when the click arrives, just before the control acts (tasks.md P89-T1c).

## 0.8.6 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.8.5 — 2026-12-24

- **Fixed:** undo and redo overwrote a field someone else had changed since the edit, wrote to one that could no longer be edited, and reported an edit for a card that was gone. Such a step is now dropped, and `labels.fieldUndoSkipped` announced when given (tasks.md P98-T5).

## 0.8.4 — 2026-12-10

- Changed: the board's layout and move rules moved into `kanban-board-layout.ts`, a tested pure module shared with the other catalogs (tasks.md P12-T11); no change in behaviour.
- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).

## 0.8.3 — 2026-11-06

- Depends on `react-headless` ^0.8.0.

## 0.8.2 — 2026-11-05

- Depends on `react-headless` ^0.7.0.

## 0.8.1 — 2026-10-18

- Fixed: a card's cell no longer carries an `aria-label` of the title alone. Its accessible name was the title while a sighted user also saw the subtitle, badges and fields (WCAG 2.5.3, label in name; reported against a waitlist board). The cell is now named by its content, so the name includes everything visible. `cardLabel` still drives the title text, the title editor and the announcements.

## 0.8.0 — 2026-10-18

- Added `allowLaneChange`, `showSearchLabel` and `fieldLayout`; `canMove` also receives the swimlane the card would land in; `allowLaneChange` (default true) refuses every cross-lane drop when false; `showSearchLabel` shows `labels.search` as visible text tied to the search field (WCAG 2.5.3); `fieldLayout="compact"` sets `data-field-layout="compact"` on the board. Ported from the Svelte package.
- In-place card title editing, ported from the Svelte package: `onTitleEdit` (double-click a title, or F2 on the card; Enter or leaving the field commits, Escape cancels, an empty title is refused; not for linked cards or a custom card renderer). Optional labels `titleEditor` and `titleEditAnnouncement`.

## 0.7.0 — 2026-10-17

- Now composed from the headless layer: the search field is the headless `SearchInput` and a match is the headless `Mark` (the `search-input` / `mark` base classes join the existing `*-search` / `*-match` hooks, so the 57 themes style them too). Keyboard movement (arrows, Home/End, page keys, right-to-left) comes from the shared `grid-navigation` module.
- Added a live drop cue (`data-drop-target` / `data-drop-blocked`, a not-allowed cursor for a refused drop) and right-to-left arrow keys (`isRtl`, `logicalKey`); every label confirmed overridable.
- Added field `validate` (with `aria-invalid` and `labels.editRefused`) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `onFieldEdit`.
- Added PageUp / PageDown and type-ahead to the grid keyboard.
- Added copy to the clipboard (`labels.copy`, `copyAnnouncement`, `copyFailed`, `onCopy`; `toClipboardText`, `copyToClipboard`).
- Search: every word must appear (any order), ignoring case and diacritics; typed field text is searched; matches are highlighted with `<mark>` (not in the data grid's cells); `labels.searchAnnouncement(matches, total)`; Escape clears.
- Ported from the Svelte 0.7.0; the pure modules come from `shared/` (`bin/sync-shared-modules`).

## 0.6.0 — 2026-10-16

- Added typed card fields (`fields`, `card.values`, `locale`) using the data grid's cell types, shown under the title.
- Added inline field editing (`onFieldEdit`): click a value or press F2; typed editors, Enter/Escape, IME-safe, refused when invalid for the type, announced.
- Added export to CSV, TSV and Excel (`labels.exportCsv` etc., `labels.exportHeaders`, `exportScope`, `exportFilename`, `onExport`); the export is dependency-free and defuses formula text.
- Selection and row lookup are O(1) per cell.

## 0.5.0 — 2026-10-16

- Added collapsible swimlanes, ported from the Svelte 0.5.0: a collapsed lane keeps its header row but renders no card rows. `collapsedLanes` (controlled; `defaultCollapsedLanes`, `onCollapsedLanesChange`) holds the collapsed lane ids; `labels.collapseLane(lane, collapsed)` gates a toggle button in the lane header (`aria-expanded`); `labels.laneCount(lane, n)` gates a visible card count. The lane title is now wrapped in `.kanban-board-lane-title`.

## 0.4.0 — 2026-10-15

- Added multi-select (`selectable`, `selected`, selection-change callback; Ctrl/Cmd+click or `x`; moving one selected card moves the group), undo (`undoable`, Ctrl/Cmd+Z, `labels.undo`), column reordering (`movableColumns`, `columnOrder`; drag a header or Alt+Shift+ArrowLeft/Right), swimlanes (`lanes`, `card.laneId`; lane id as the fourth `onMove` argument), a drag preview (`dragPreviewText`, `data-dragging`) and virtualization (`virtualize`), ported from the Svelte 0.4.0.

## 0.3.0 — 2026-10-14

- Added collapsible columns, per-column add-card buttons and hard WIP limits (`strictLimit`), ported from the Svelte 0.3.0.
- Added `filter` and `compare`, drop position and in-column drag reorder, locked cards, Alt+ArrowLeft/Right column move and `cardAttrs`, ported from the Svelte 0.3.0.
- Added the consumer-requested capabilities, ported from the Svelte 0.3.0: card `subtitle` / `badges` / `href` and a `renderCard` prop, `card.flag` / `column.flag` / `column.accent`, `allowedColumns`, `card.draggable`, an async `onMove` with a pending state and rollback (`onMoveError`), `columnHeader` / `columnFooter`, `labels.emptyColumn` and a board `search`.

## 0.2.0 — 2026-10-14

- Added `readonly`, `canMove` (with `labels.moveBlocked`) and within-column reorder (Alt+ArrowUp/Down fires `onReorder`, with `labels.reorderAnnouncement`), ported from the Svelte 0.2.0.

## 0.8.1 — 2026-10-18 — 2026-10-11

Fixed: keys in an open move menu no longer reach the grid; focus and the roving cursor follow a moved card to its new
column; clicking a cell moves the cursor; the tab stop survives the board shrinking; choosing or dropping on a card's own
column is not a move; without `labels.moveButton` no unnamed button renders and the menu is named by the card. See the
repository CHANGELOG (2026-10-11) and `spec/index.md` §8.

## 0.1.1 — 2026-10-01

**Fix: dependency range on `@lilydesignsystem/react-headless` widened
from `^0.1.0` to `^0.2.0`.** This package composes the headless `IconButton` (plus, for the listbox pickers and
kanban-board, `Listbox`) with props (`baseClass`, the active-descendant
`navigation` mode, …) that only exist in
react-headless 0.2.0, but `^0.1.0` never resolves to a 0.2.x release,
so a fresh install got 0.1.0 and those props were dropped: Escape left
`aria-expanded="true"` and option selection never applied. Found when
the react example app's picker e2e tests failed against the published
packages, and confirmed by forcing react-headless 0.2.0, which made every
one pass. The same defect and fix as the Svelte catalog's 0.1.2. No
source change.

## 0.1.0 — 2026-09-22

Initial release. Ported from the canonical
[`@lilydesignsystem/svelte-kanban-board`](../lily-design-system-svelte-kanban-board/)
(see [spec/helpers/index.md § kanban-board contract](../spec/helpers/index.md)),
translated to React 19 idioms (hooks instead of runes, controlled
callbacks instead of two-way binding). Composes
`@lilydesignsystem/react-headless`'s `KanbanTable` family (structural,
unmodified) and its `IconButton`/`Listbox` pair (the same components
every React preference picker already depends on) for the per-card
"Move to…" action menu. Per WCAG 2.5.7 and the Atlassian Pragmatic
Drag and Drop accessibility research cited in the Svelte spec, card
movement is never arrow-key-drag-only: Enter/Space opens the move
menu; native HTML5 drag-and-drop is supplementary. WIP limits render
as a `data-over-limit` styling hook, not an enforced block. One
`aria-live="polite"` status region announces every successful move.

Deliberate deviation from the reference: move-button focus-return uses
a per-card ref map instead of the Svelte version's single shared
`bind:ref` (which silently points at whichever card mounted last) —
see spec/index.md §12.

---

Lily™ and Lily Design System™ are trademarks.
