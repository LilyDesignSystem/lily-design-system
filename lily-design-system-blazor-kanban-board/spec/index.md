# KanbanBoard — Specification (Blazor helper)

Ported from the canonical
[Svelte package's spec/index.md](../../lily-design-system-svelte-kanban-board/spec/index.md)
with the same § numbering; only framework-specific detail differs.

## 1. Purpose

A headless control that turns a set of cards and columns into an
interactive kanban board: cards move between columns by pointer
drag-and-drop or, independently, by a keyboard-accessible per-card
"Move to…" menu — never drag-only. WAI-ARIA APG Grid roving-tabindex
keyboard navigation. The component owns state and behaviour; it does
not own the grid's base markup.

## 2. Scope

In scope: rendering a board from `Columns`/`Cards` data, pointer
drag-and-drop between columns, a keyboard-accessible move menu per
card, WIP (work-in-progress) limits with a warning state, derived card
counts, APG grid roving-tabindex keyboard navigation, and `aria-live`
move announcements.

Out of scope (v1 non-goals, not silent gaps — see §9): drag-preview/
ghost-element rendering, virtualization, undo/redo, column reordering,
swimlanes, card selection/bulk-move, search/filter, collapsible
columns. Same reasoning as the canonical Svelte spec §2.

## 3. Composition

`KanbanBoard` depends on `LilyBlazorHeadless.Components`'s `KanbanTable`,
`KanbanTableHead`, `KanbanTableBody`, `KanbanTableRow`, `KanbanTableTH`,
`KanbanTableTD` as a real `ProjectReference` and renders them
unmodified — the same "depend on, don't vendor" rule this catalog's
picker helpers follow for `IconButton`/`Listbox`. It also depends on
`IconButton` and `Listbox` (the same headless components the picker
helpers compose) for the per-card move-menu trigger and the menu
itself — a small button-opens-listbox popup, structurally identical to
every picker's own shape, just anchored to a grid cell instead of a
page header.

**Divergence from the Svelte contract, found while composing this
catalog's own headless layer:** the canonical Svelte spec says
"`KanbanTable` keeps owning `<table role="grid">`… `KanbanTableTD`'s
existing `active` prop (roving `tabindex`/`aria-selected`) is reused
as-is." (Since 2026-10-10 the cursor is `tabindex` only — no cell carries `aria-selected`, because focus is not selection.) This catalog's actual `KanbanTable`/`KanbanTableBody`/
`KanbanTableTD` render `role="region"` / `role="list"` /
`role="listitem"` respectively (a WAI-ARIA Grid did not exist in this
headless catalog when they were built), and `KanbanTableTD` has **no**
`Active`/roving-tabindex parameter of any kind — only
`Label`/`CssClass`/`ChildContent`/`AdditionalAttributes`. Rather than
modify the headless components (out of scope for this port), this
package overrides `role` to `grid`/`rowgroup`/`gridcell` per element via
`AdditionalAttributes` splatting, relying on Blazor's documented
last-attribute-wins merge order (each headless component's own explicit
`role` appears _before_ its own `@attributes="AdditionalAttributes"` in
its markup, so a caller-supplied `role` always wins) — and implements
the entire roving-tabindex model itself (`tabindex`, `data-row`,
`data-col` — never `aria-selected`, since focus is not selection) the same way, via the same mechanism. Verified
against the actual rendered DOM in `KanbanBoardTests.cs`, not just that
it compiles. See CHANGELOG.md.

## 4. HTML

```
<div class="kanban-board {CssClass}">
  <KanbanTable Label="{Label}" role="grid">
    <caption>{Caption}</caption>                  <!-- only when Caption is set -->
    <KanbanTableHead>
      <KanbanTableRow>
        <KanbanTableTH data-over-limit>            <!-- only when column.WipLimit is exceeded -->
          {column.Title}
          <span class="kanban-board-count">{Labels.CardCount(count)}</span>
          <span class="kanban-board-wip-warning">{Labels.OverLimit(count, limit)}</span>  <!-- only when over limit -->
        </KanbanTableTH>
      </KanbanTableRow>
    </KanbanTableHead>
    <KanbanTableBody role="rowgroup">
      <KanbanTableRow>
        <KanbanTableTD role="gridcell" tabindex data-row data-col>
          <span class="kanban-board-card-title">{CardLabel(card)}</span>
          <button class="kanban-board-move-button" aria-haspopup="listbox" aria-expanded>…</button>
          <ul class="kanban-board-move-list" role="listbox" aria-label="…">  <!-- only while open -->
            <li role="option">{destinationColumn.Title}</li>
          </ul>
        </KanbanTableTD>
      </KanbanTableRow>
    </KanbanTableBody>
  </KanbanTable>
  <p class="kanban-board-status" aria-live="polite"></p>
</div>
```

## 5. Parameters

| Parameter              | Type                                                | Required | Default                 |
| ---------------------- | --------------------------------------------------- | -------- | ----------------------- |
| `Label`                | `string`                                            | yes      | —                       |
| `Columns`              | `IReadOnlyList<KanbanColumn>`                       | yes      | —                       |
| `Cards`                | `IReadOnlyList<KanbanCard>`                         | yes      | —                       |
| `Caption`              | `string?`                                           | no       | —                       |
| `CardLabel`            | `Func<KanbanCard, string>?`                         | no       | `card.Title`            |
| `OnMove`               | `EventCallback<(string CardId, string ToColumnId)>` | no       | —                       |
| `Labels`               | `KanbanLabels`                                      | no       | `new()`                 |
| `CssClass`             | `string`                                            | no       | `""`                    |
| `AdditionalAttributes` | `Dictionary<string, object>?`                       | no       | `null` (spread on root) |

`KanbanColumn`: `Id` (required), `Title` (required), `WipLimit?: int`.

`KanbanCard`: `Id` (required), `ColumnId` (required), `Title`
(required). Card order within a column follows the order cards appear
in the `Cards` list.

`KanbanLabels` — every field optional, but its presence gates the
control it names, matching every other helper's
label-presence-gates-control convention: `CardCount(count)`,
`OverLimit(count, limit)`, `MoveButton(card)` (accessible name for the
per-card move trigger), `MoveMenuLabel` (accessible name for the move
listbox), `MoveAnnouncement(cardTitle, columnTitle)`, and `MoveAnnouncementAt(cardTitle, columnTitle,
position, total)`, used instead after a drop on a card in another column, which names the 1-based place and the count
of cards shown where it landed (§8.149, P81-T2).

## 6. Behaviour

**Rendering.** Cards are grouped by `ColumnId` and rendered as a
rectangular grid: the number of body rows equals the largest column's
card count, and a column with fewer cards pads its remaining rows with
empty `KanbanTableTD` cells.

**Card move — pointer.** Native HTML5 drag-and-drop: a card's title is
`draggable`; dropping it on another column's cell moves it there via
the same `OnMove` callback the keyboard path uses. Supplementary, not
primary — see below.

**Card move — keyboard.** Enter/Space on a focused card cell opens that
card's own "Move to…" menu (a headless `Listbox` in
`Navigation="active-descendant"` mode, composed exactly like a picker's
own popup); choosing a destination column calls `OnMove`, closes the
menu, and returns focus to the move-button. Escape closes without
moving.

**WIP limits.** `column.WipLimit`, when set, is compared against that
column's current card count; a column over its limit carries
`data-over-limit` on its header cell and renders `Labels.OverLimit`'s
text — rendered only when `Labels.OverLimit` is supplied.

**Announcements.** Every move writes a string to a single
`kanban-board-status` `aria-live="polite"` region, built from
`Labels.MoveAnnouncement` — never a hardcoded sentence.

**Keyboard.** WAI-ARIA APG Grid pattern, hand-rolled (see §3): exactly
one body cell carries `tabindex="0"` at a time. `ArrowUp`/`ArrowDown`
move within a column and clamp; `ArrowLeft`/`ArrowRight` move across
columns and clamp; `Home`/`End` jump to the first/last row of the
current column; `Ctrl+Home`/`Ctrl+End` jump to the grid's first/last
cell; `Enter`/`Space` opens the focused card's move menu. While the
move menu is open, the grid-level keydown handler stands down (see §9)
— Blazor's `KeyboardEventArgs` carries no event-target information, so
it cannot distinguish "key pressed on the cell" from "key pressed on
the nested move button/listbox" the way the canonical Svelte
implementation's `event.target.closest(...)` check can.

**Focus.** No component in this catalog's headless `KanbanTable` family
exposes an `ElementReference` for its `<td>`. Grid-cell focus is
therefore driven by `focusOn` in the data grid's `grid-dom.js`, targeting a
per-cell `id`, deferred to `OnAfterRenderAsync` so the DOM the browser
focuses already reflects the new `tabindex` state — the
same "id-targeted focus, deferred to after render" idiom `DateTimePicker`
and `ThemePicker` already use for cases with no `ElementReference`.
Move-button/listbox focus uses real `ElementReference`s (both
`IconButton` and `Listbox` expose one), keyed per card id.

**SSR.** All DOM writes happen through `IJSRuntime` inside
`OnAfterRenderAsync`; server render emits `Cards` in their given order
with no move menu open.

## 7. Accessibility

WAI-ARIA APG Grid pattern (`role="grid"`, applied via attribute-splat
override — see §3). Roving-tabindex focus management for body cells.
The move menu follows the exact same icon-button-opens-listbox contract
every picker uses (`aria-haspopup="listbox"`, `aria-expanded`,
`aria-activedescendant` inside the open listbox). State changes are
announced through one live region.

## 8. Acceptance criteria

- §8.1 Renders `<div class="kanban-board">` wrapping a `KanbanTable`
  whose rendered `role` is `"grid"` (overridden from the headless
  default) and `aria-label` comes from `Label`.
- §8.2 Renders one `KanbanTableTH` per column with its title and, when
  `Labels.CardCount` is supplied, a derived card count.
- §8.3 A column over `WipLimit` carries `data-over-limit` and
  renders `Labels.OverLimit`'s text; a column at or under its limit, or with
  no `WipLimit` set, carries neither.
- §8.4 Cards render as a rectangular grid: the body has as many rows
  as the largest column's card count, and shorter columns pad with
  empty cells rather than shifting other columns' rows.
- §8.5 Exactly one body cell (`.kanban-table-td`) carries
  `tabindex="0"` at any time; arrow keys move it and clamp at the
  grid's edges rather than wrapping.
- §8.6 `Home`/`End` move within the current column;
  `Ctrl+Home`/`Ctrl+End` move to the grid's first/last cell.
- §8.7 Enter/Space on a focused card opens that card's own move menu
  (`aria-haspopup="listbox"`, `aria-expanded` toggles, a
  `role="listbox"` of destination columns appears).
- §8.8 Choosing a destination column in the move menu calls `OnMove`
  with the card's id and the destination column's id, closes the
  menu, and returns focus to the move button.
- §8.9 Escape closes the move menu without calling `OnMove`.
- §8.10 A pointer drag-and-drop of a card onto another column's cell
  calls `OnMove` the same way the keyboard path does.
- §8.11 Every successful move writes an announcement to
  `kanban-board-status` (`aria-live="polite"`) built from
  `Labels.MoveAnnouncement`; no announcement fires when that label is
  absent.
- §8.12 Extra attributes spread onto the root `<div>`.
- §8.13 `KanbanTableBody` and `KanbanTableTD` render `role="rowgroup"`
  and `role="gridcell"` respectively (overridden from the headless
  defaults of `"list"`/`"listitem"`).
- §8.14 No hardcoded user-facing strings: every label comes from a
  parameter or a `Labels.*` function.

**Added 2026-10-11** (canonical §8.13–§8.16; see the Svelte package's spec):

- Without `labels.moveButton` no unnamed move button renders; Enter/Space on
  the card's cell opens the menu, which is then named by the card itself.
- Keys pressed inside the open move menu never move the grid cursor, and
  choosing a destination does not reopen the menu.
- Choosing the card's current column, or dropping a card on it, is not a
  move: no `onMove`, no announcement.
- Focusing a cell by pointer moves the roving cursor there; when the board
  shrinks under the cursor, exactly one cell stays tabbable; after a move,
  focus and the cursor follow the card to its new column (its move button,
  or its cell when there is none).
- A column is over its `wipLimit` only with more cards than the limit;
  exactly at the limit it is full, not in breach.

Blazor note: the Blazor `Listbox` does not stop key propagation, so an Enter that chooses a destination may also reach the grid's handler after the menu has closed. bUnit dispatches events without bubbling, so this ordering is not covered by the suite and has not been checked in a browser.

## 9. Non-goals and deviations from the Svelte reference

Non-goals: drag-preview/ghost-element rendering, virtualization,
undo/redo, column reordering, swimlanes, card selection/bulk-move,
search/filter, collapsible columns — see §2.

Deviations, both documented above: (1) the `role` overrides required
because this catalog's headless `KanbanTable` family predates the
WAI-ARIA Grid pattern (§3); (2) the grid-level keydown handler bails
out entirely while the move menu is open, rather than relying on
`event.target.closest(...)` target introspection Blazor's
`KeyboardEventArgs` does not provide (§6); (3) `@ondragover` cannot
carry both a plain handler and an `:preventDefault` modifier on the
same _component_ tag in Blazor (`RZ10010` — both lower to one
"ondragover" parameter and collide), so `data-over-limit`'s pointer
counterpart, dragover-accepts-drop, is unconditional rather than gated
on "a card drag is in progress" the way the Svelte reference gates it;
harmless, since `OnColumnDropAsync` still only acts when it can resolve
a real dragged `KanbanCard`.

## 10. Relationship to the headless layer and other helpers

`KanbanBoard` composes two different headless shapes in one package:
the structural `KanbanTable` family and the interactive
`IconButton`/`Listbox` pair every picker helper already depends on.
Follows every other Blazor helper's established rules: headless (no
bundled CSS), SSR-safe, i18n-clean (label-presence gates each control).

## Svelte 0.2.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§8.17–§8.21 there): `readonly`, `canMove` with `labels.moveBlocked`, and Alt+ArrowUp/Down reorder via `onReorder(cardId, toIndex)` with `labels.reorderAnnouncement`. See the Svelte spec for the contract and the SVAR survey (§11).

## Svelte 0.3.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§12 there; clauses §8.22–§8.30): collapsible columns (`collapsedColumns`, `labels.collapseColumn`), add-card buttons (`labels.addCard`, `onAddCard`) and hard limits (`column.strictLimit`).

## Svelte 0.3.0 parity, round 3 (2026-10-14)

Ported from the Svelte canonical spec (§13 there; clauses §8.31–§8.47): `filter` / `compare`, drop position (`onMove`'s optional third argument, `data-drop-target`, in-column drop calls `onReorder`), `card.locked`, Alt+ArrowLeft/Right column move and `cardAttrs`; and the consumer-requested capabilities (Svelte spec §14, clauses §8.48–§8.62): card body, flags, `allowedColumns`, async move (`moveHandler` where the idiom has events), column header/footer, `labels.emptyColumn`, `search`.

## Svelte 0.4.0 parity (2026-10-15)

Ported from the Svelte canonical spec (§15 there; clauses §8.63–§8.83): multi-select and group move, undo, column reordering, swimlanes, drag preview and virtualization. See the Svelte spec for the contract; idiom differences (prop casing, event vs callback, async hooks) follow this package's earlier parity sections.

Blazor differences: `Selected` / `ColumnOrder` bind with `@bind-`; `OnMoveToLane` is raised in addition to `OnMove` (as `OnMoveAt` is for the drop index), so `MoveHandler`'s signature is unchanged; `DragPreviewText` is delivered as `data-kanban-drag-preview` read by a one-time document listener in `KanbanBoard.razor.js`, because Blazor's drag event cannot call `setDragImage`; `Virtualize` reads `scrollTop` through `grid-dom.js` in its `onscroll` handler.

### Layout and move rules (P12-T11)

`KanbanLayout.cs` groups cards by their current column, including pending moves. The header, cells and footer use
one layout per render. Counts and strict limits include hidden cards. Search, filtering and stable sorting determine
which cards appear in each swimlane. Virtualization counts lane headers when calculating spacer heights and keeps
the keyboard tab stop in the rendered window. When a search or collapse shortens the board, the cursor stays
within the remaining rows. A parent can update the contents of `Selected` and pass the same list again.

`KanbanMoves.cs` checks permissions, column limits and selection order. It decides which cards fit before any
move starts. Each admitted card uses one place even while its save is pending. Successful moves in a group
form one undo step in card order. The board remembers the latest 50 steps.

## Collapsible lanes (2026-10-16)

Ported from the Svelte canonical (its spec "Collapsible lanes", tests §8.91–§8.94). A lane header `<th class="kanban-board-lane" scope="rowgroup" data-lane-id>` holds an optional `.kanban-board-lane-toggle` button (`aria-expanded`, named by `labels.collapseLane(lane, collapsed)`; glyph ▸ / ▾), the title in `.kanban-board-lane-title`, and an optional `.kanban-board-lane-count` (`labels.laneCount(lane, count)`, the lane's cards under the current search/filter). A collapsed lane's header carries `data-collapsed` and the lane contributes no row slots, so a board with every lane collapsed has only headers.

## 11. Typed fields, inline editing, export (0.6.0, 2026-10-16)

The data grid's cell types and export, applied to cards; ported from the Svelte canonical with these Blazor idioms.

- **Typed fields**: `Fields` is a list of `DataGridColumn` (the data grid's own record: `Id`, `Header`, `Type`, `Options`, `NumberFormat`, `DateFormat`, `TimeFormat`, `Parse`, `Validate`, `Exportable`, `ExportValue`, `Editable`, …), read from `card.Values[id]` (a `DataGridRow`). `Type` fills in the field's `Format`, `Compare` and `ExportValue` through the data grid's `CellTypes.Resolve`, once per `Fields` / `Locale` change. With no `Locale` a value shows as stored. A field shows under the card title as a `.kanban-board-card-field`-style element holding its header (`.kanban-board-card-field-name`) and its value; a read-only card omits empty fields.
- **Date fields** use the calendar day of a `DateOnly` or `DateTime` for the native input, in `yyyy-MM-dd` format. The default parser keeps the stored value when the day is unchanged. Changing the day returns an ISO date string and clearing it returns `null`. A field's own `Parse` takes precedence.
- **Inline editing**: a field edits in place when its `Editable` is set, `OnFieldEdit` has a handler, the board is not `Readonly`, and the card is not locked. `Text`, `Number`, `Link`, `Date`, `Time`, `Select` and `Radio` fields edit; the others display and export only. The value becomes a `.kanban-board-field-button` (`tabindex="-1"` in the board and chart; named by the header plus the value); clicking it, or F2 on the card (first editable field), opens `.kanban-board-field-editor` (an `<input>` of the type, or a `<select>` of `Options`). **Enter** commits, **Escape** cancels, blur commits; the editor owns its keys (they never reach the grid), and an input method's composing keys (`"Process"`) never commit or cancel. A value that does not fit the type, or that `Validate` refuses, is refused: the editor stays open and `Labels.EditInvalid` is announced. An unchanged value reports nothing. **Blazor deviation:** Tab does not move to the next field's editor (a keydown handler cannot decide `preventDefault` per event); it moves on normally and the blur commits. `OnFieldEdit` receives a `KanbanFieldEdit` (`CardId`, `FieldId`, `Value`, `Previous`); `Labels.EditAnnouncement(title, header, text)`.
- **Export**: `Labels.ExportCsv` / `ExportTsv` / `ExportExcel` each gate a `.kanban-board-export-button` (`data-kanban-export-format`) inside a `.kanban-board-export` group named by `Labels.Export`; none renders without `Labels.ExportHeaders` (a `KanbanExportHeaders`; there is no English header). The file holds one row per card, column by column in display order: title, column, then — when named — lane (with `Lanes`), subtitle, badges (`; ` joined) and flag, then every field with `Exportable` (typed values stay numbers, booleans and dates; the rest is the text shown). `ExportScope`: `View` (default, what the search and filter leave) or `Selected`. `ExportFilename` is the base name. Spreadsheet-formula text is defused. `OnExport` is raised with the `DataGridExport`; `ExportHandler` returning `false` takes over the download; otherwise the file is saved and `Labels.ExportAnnouncement(format, count, filename)` is announced. The buttons are disabled with nothing to export.
- **Dependency**: the package references `LilyDesignSystem.Blazor.DataGrid` (for `DataGridColumn`, `CellTypes`, `ExportData`, `DataGridExport`) rather than copying its sources; `TypedFields.cs` is the small internal helper that reads, formats, parses and exports one field.

## Search, copy, keyboard, validation and undo (0.7.0)

- Added search that matches every typed word in any order, ignoring case and diacritics, and looks in typed field text too; Escape in the field clears it; `Labels.SearchAnnouncement`. The field carries the headless `search-input` class (written by hand, not composed).
- Added copy to the clipboard: `Labels.Copy` (needs `ExportHeaders`), `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added PageUp / PageDown, type-ahead on card titles in the focused column, and right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says). Movement uses the new public `GridMotion` from the data-grid package.
- Added field `Validate` messages (`Labels.EditRefused`, `aria-invalid` on the open editor, cleared when the person types) and undo / redo of field edits (Ctrl/Cmd+Z once no move is left to undo, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `OnFieldEdit`, with `Labels.FieldUndoAnnouncement` / `FieldRedoAnnouncement`.
- **Never over a later change** (P98-T5): undo applies only while the card still holds what the edit left and the field can still be edited (its card locked, for one), and redo only while it holds what the undo left. Otherwise the step is dropped, `OnFieldEdit` is not called, and `Labels.FieldUndoSkipped(card, field)` is announced when you give it. Write each edit into your cards, as the value now is read from them.
- **A save that can fail** (P89-T1b): give the board a `FieldEditHandler` (a `Func<KanbanFieldEdit, Task>`) and a `TitleEditHandler` (a `Func<KanbanTitleEdit, Task>`) that save the edit. While its task runs the field or title is `aria-busy`, its editor stays open and read-only, and `Labels.SavingEdit(card, header)` is announced; one save runs at a time. `OnFieldEdit` or `OnTitleEdit` is raised once it has succeeded, and is where to update your cards. A task that faults or is cancelled keeps the draft with `Labels.SaveFailed(card, header)` beside it, or your own reason if you throw a `DataGridSaveException`, and Enter tries again. Other exceptions' text is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded. A title uses `Labels.SavingTitle(title)` and `Labels.SaveTitleFailed(title)`. Tests: `KanbanBoardSlowSaveTests.cs`.
- **A click while editing** (P89-T1e): pressing another control of the component with a mouse or a finger leaves the editor, but the edit is saved, and the editor closed, only on the release, just before the control acts on the click. So nothing moves under the pointer and the click is not lost. A drag, a context menu or the pointer leaving the component ends the press too; Tab, or a press elsewhere on the page, saves at once. The root element listens (`onmousedown`, `onmouseup`, `onmouseleave`, `oncontextmenu`, `ondragstart`) only while an editor is open; a consumer's own handler for any of these on the root replaces this, and leaving the editor then saves at once.
- Added a live drop cue: the cell a dragged card is over carries `data-drop-blocked` (not `data-drop-target`) when `CanMove`, `AllowedColumns` or a strict WIP limit would refuse it. Blazor cannot conditionally cancel `dragover`, so the browser's not-allowed cursor is not shown.

## Moving a card by touch (P81-T1, 2026-12-13)

Decision (shared with the Svelte package, its spec §16): **the Move button is the touch path, so a board that can move
cards must name it** with `labels.moveButton`. Native HTML5 drag and drop does not start from a touch in most phone
browsers, and a phone has no keyboard for Enter or Space on a card's cell, so without the button a touch-screen user
cannot move a card at all (WCAG 2.5.7). A long-press pointer drag was not built. This package has no development-warning
channel, so the rule is documented here and in the usage docs rather than warned at run time.

## Scrolling while dragging (P81-T4, 2026-12-13)

Chromium scrolls a container when a dragged card is held near its edge; WebKit and Firefox do not, so on a narrow window
a card could not be dragged to a column out of view. Blazor runs `dragover` on the server, so `KanbanBoard.razor.js` (its scrolling generated from the shared module by `bin/sync-shared-modules`) is attached to the board's root after the first render of a board that is not `Readonly`, and detached on dispose; while a card is dragged (a cell carries `data-dragging`), each `dragover` on a cell calls `edgeScroll` in the browser. `KanbanBoardEdgeScrollTests.cs` checks the attach and detach. The scrolling is the shared `drag-edge-scroll.ts`: the nearest
container that can scroll on each axis (the board, its scroll area, a consumer's wrapper, or the page) moves by a step
that grows as the pointer nears its edge, within a band of at most 48 CSS pixels or a quarter of the container. Deltas are
physical, so right-to-left needs nothing extra. Same behaviour as the Svelte package (its spec §17), which is checked in
Chromium, WebKit and Firefox by the SvelteKit app's `e2e/task-board-drag.spec.ts`.
