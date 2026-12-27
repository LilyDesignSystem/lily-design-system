# KanbanBoard — Specification (Web Components helper)

Canonical contract for `@lilydesignsystem/web-components-kanban-board`,
registered as `<lily-kanban-board>`. Ports
[`@lilydesignsystem/svelte-kanban-board`](../../lily-design-system-svelte-kanban-board/spec/index.md)
(proposed 2026-09-21) to this catalog's vanilla-custom-element idiom.
Svelte wins on behaviour; this package supplies the custom-element API
shape. Ported 2026-09-22, after the React, Vue, Angular, and Blazor
catalogs.

## 1. Purpose

A headless control that turns a set of cards and columns into an
interactive kanban board: cards move between columns by pointer
drag-and-drop or, independently, by a keyboard-accessible per-card
"Move to…" menu — never drag-only. WAI-ARIA APG Grid roving-tabindex
keyboard navigation. The component owns state and behaviour; it does
not own the grid's base markup.

## 2. Scope

In scope: rendering a board from `columns`/`cards` data, pointer
drag-and-drop between columns, a keyboard-accessible move menu per
card, WIP (work-in-progress) limits with a warning state, derived card
counts, APG grid roving-tabindex keyboard navigation, and `aria-live`
move announcements.

Out of scope (v1 non-goals, not silent gaps — see §9): drag-preview/
ghost-element rendering, virtualization, undo/redo, column reordering,
swimlanes, card selection/bulk-move, search/filter, collapsible
columns. Same reasoning as the Svelte reference — see
[spec/helpers/index.md § kanban-board contract](../../spec/helpers/index.md).

## 3. Composition

`<lily-kanban-board>` depends on
`@lilydesignsystem/web-components-headless`'s `<lily-kanban-table>` as
a real npm dependency and renders it unmodified — the same
"depend on, don't vendor" rule every other helper follows. It also
depends on `<lily-icon-button>` for the per-card move-menu trigger.

Two structural differences from the Svelte reference, both forced by
this catalog's own architecture (read before assuming a gap):

- **No `KanbanTableTD` family exists here.** This catalog's
  `<lily-kanban-table>` is a single autonomous custom element wrapping
  a real `<table role="region">` — see its own doc comment for why the
  role is `"region"` by default — with **no** sub-element family
  (`KanbanTableTD`/`KanbanTableTH`/etc.). The consumer supplies
  `<thead>`/`<tbody>`/`<tr>`/`<th>`/`<td>` as plain light-DOM children,
  built with `document.createElement`/`appendChild` (never `innerHTML`
  or a template-literal string — the HTML5 parser silently drops a
  bare `<thead>`/`<tr>`/`<td>` start tag outside a real `<table>`'s own
  insertion mode; see `<lily-kanban-table>`'s own doc comment). This
  component therefore builds and owns its `<td>`/`<th>` cells directly
  (classes `kanban-board-th`/`kanban-board-td`), rather than reusing an
  `active` prop on a shared sub-component the way the Svelte/React/Vue/
  Angular ports do. There is no risk of the `active`-prop overload
  those ports had to reason about — WAI-ARIA APG Grid roving-tabindex
  (`tabindex` only — never `aria-selected`, since focus is not selection)
  is implemented directly on cells this
  package owns outright.
- **`role="grid"` is set explicitly.** `<lily-kanban-table>` defaults
  its inner `<table>` to `role="region"` (a deliberate, documented
  quirk, not "fixed" here) but copies every other host attribute —
  `role` included — onto the inner table via its own
  `passThroughAttributes` mechanism. This component writes
  `<lily-kanban-table role="grid" label="…">`, which relies on exactly
  that pass-through to get the grid role onto the real table; no
  monkey-patching.

The per-card move menu is hand-rolled markup (a `<ul role="listbox">`
built with `document.createElement`), **not** a composed
`<lily-listbox>`. `<lily-listbox>` in this catalog's headless layer is
an autonomous custom element with a fixed `<ul>` shape of its own — see
[spec/helpers/index.md § Composition with the headless layer](../../spec/helpers/index.md)
for why every Web Components picker helper (`theme-picker`,
`locale-picker`, …) already made the same call for their own dropdowns
rather than nesting `<lily-listbox>` inside a trigger. `theme-picker.ts`
is the established reference for this shape; `kanban-board.ts` mirrors
it, anchored to a grid cell instead of a page header.

## 4. HTML

```html
<lily-kanban-board
  label="…"
  caption="…"
>
  <!-- rendered content, replaces any light-DOM children -->
</lily-kanban-board>
```

renders:

```html
<div class="kanban-board {class}">
  <lily-kanban-table
    role="grid"
    label="{label}"
  >
    <table
      class="kanban-table"
      role="grid"
      aria-label="{label}"
    >
      <caption>
        {caption}
      </caption>
      <!-- only when caption is set -->
      <thead>
        <tr>
          <th
            class="kanban-board-th"
            scope="col"
            data-over-limit
          >
            <!-- only when column.wipLimit is exceeded -->
            {column.title}
            <span class="kanban-board-count">{labels.cardCount(count)}</span>
            <!-- only when labels.cardCount is set -->
            <span class="kanban-board-wip-warning">{labels.overLimit(count, limit)}</span>
            <!-- only when over limit AND labels.overLimit is set -->
          </th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td
            class="kanban-board-td"
            role="gridcell"
            data-row
            data-col
            tabindex
          >
            <!-- tabindex="0" on exactly one cell -->
            <span
              class="kanban-board-card-title"
              draggable="true"
              >{cardLabel(card)}</span
            >
            <lily-icon-button
              base-class="kanban-board-move-button"
              label="{labels.moveButton(card)}"
              tabindex="-1"
              aria-haspopup="listbox"
              aria-expanded
              aria-controls="{listId}"
              >⇄</lily-icon-button
            >
            <ul
              class="kanban-board-move-list"
              id="{listId}"
              role="listbox"
              aria-label="{labels.moveMenuLabel}"
              tabindex="-1"
              hidden
            >
              <!-- hidden unless this card's menu is open -->
              <li
                class="kanban-board-move-option"
                role="option"
                aria-selected
                data-active
              >
                {destinationColumn.title}
              </li>
            </ul>
          </td>
        </tr>
      </tbody>
    </table>
  </lily-kanban-table>
  <p
    class="kanban-board-status"
    aria-live="polite"
  ></p>
</div>
```

**Deviation from the Svelte markup shape:** every card's move-menu
`<ul>` is always present in the DOM (one per card with a card), toggled
via the `hidden` attribute, rather than mounted/unmounted per the
Svelte reference's `{#if openCardId === card.id}`. Toggling `hidden`
keeps the listbox out of the accessibility tree and tab order exactly
as unmounting would, while letting open/close/navigate update state
attributes in place (`#syncMoveMenu`) instead of triggering a
structural rebuild that would have to re-resolve focus. See §6.

## 5. Public surface

| Member      | Kind                 | Type                                           | Required | Default      |
| ----------- | -------------------- | ---------------------------------------------- | -------- | ------------ |
| `label`     | attribute + property | `string`                                       | yes      | —            |
| `caption`   | attribute + property | `string`                                       | no       | —            |
| `columns`   | property-only        | `KanbanColumn[]`                               | yes      | `[]`         |
| `cards`     | property-only        | `KanbanCard[]`                                 | yes      | `[]`         |
| `cardLabel` | property-only        | `(card: KanbanCard) => string`                 | no       | `card.title` |
| `onMove`    | property-only        | `(cardId: string, toColumnId: string) => void` | no       | —            |
| `labels`    | property-only        | `KanbanLabels`                                 | no       | `{}`         |
| `class`     | attribute            | `string`                                       | no       | `""`         |

`columns`/`cards`/`cardLabel`/`onMove`/`labels` are **property-only** —
arrays of objects and functions have no clean attribute-string
encoding, the same convention `picker-bar`'s `shareTargets`/`themeProps`
already establishes in this catalog. Setting a property triggers a
structural rebuild (`#render()`); reading it returns a defensive copy.

`KanbanColumn`: `id` (required), `title` (required), `wipLimit?: number`.

`KanbanCard`: `id` (required), `columnId` (required), `title`
(required). Card order within a column follows the order cards appear
in the `cards` array.

`KanbanLabels` — every field optional, but its presence gates the
control it names, matching every other helper's label-gating
convention: `cardCount(count)`, `overLimit(count, limit)`,
`moveButton(card)` (accessible name for the per-card move trigger),
`moveMenuLabel` (accessible name for the move listbox),
`moveAnnouncement(cardTitle, columnTitle)`.

The move button itself is **not** gated on `labels.moveButton` being
present — it always renders (with an empty accessible name if
unlabelled) because it is the sole keyboard-accessible path to move a
card; only its _name_ is gated. This matches the Svelte reference
exactly (`label={labels.moveButton?.(card) ?? ""}`).

## 6. Behaviour

**Rendering.** Cards are grouped by `columnId` and rendered as a
rectangular grid: the number of body rows equals the largest column's
card count, and a column with fewer cards pads its remaining rows with
empty cells.

**Card move — pointer.** Native HTML5 drag-and-drop: a card's title
span is `draggable`; dropping it on another column's cell moves it
there via the same `onMove` callback the keyboard path uses.
Supplementary, not primary.

**Card move — keyboard.** Enter/Space on a focused card cell opens that
card's own "Move to…" menu; choosing a destination column calls
`onMove`, closes the menu, and returns focus to **that card's own**
move button — see §10 for why this is asserted explicitly, not
assumed. Escape closes without moving.

**WIP limits.** `column.wipLimit`, when set, is compared against that
column's current card count; a column over its limit carries
`data-over-limit` on its header cell and renders `labels.overLimit`'s
text — rendered only when `labels.overLimit` is supplied. Not
enforced — a styling/warning hook only.

**Announcements.** Every move writes a string to a single
`kanban-board-status` `aria-live="polite"` region, built from
`labels.moveAnnouncement` — never a hardcoded sentence.

**Keyboard — grid.** WAI-ARIA APG Grid pattern: exactly one body cell
carries `tabindex="0"` at a time. `ArrowUp`/`ArrowDown` move within a
column and clamp; `ArrowLeft`/`ArrowRight` move across columns and
clamp; `Home`/`End` jump to the first/last row of the current column;
`Ctrl+Home`/`Ctrl+End` jump to the grid's first/last cell; `Enter`/
`Space` opens the focused card's move menu.

**Keyboard — move menu.** `ArrowUp`/`ArrowDown` move the active option
and clamp; `Home`/`End` jump; `Enter`/`Space` chooses the active
option; `Escape` closes without moving; `Tab` moves focus to the move
button first (without cancelling the key, so the browser's default Tab
proceeds from the picker's position) then closes without refocusing —
mirrors `theme-picker`'s own established Tab handling.

Every one of the move menu's own handled keys calls
`event.stopPropagation()`. The listbox is a descendant of the grid
cell that owns `onGridKeydown`; without stopping propagation, every
keystroke inside the open menu would ALSO reach the grid's own
roving-tabindex handler (e.g. `ArrowDown` would move the listbox's
active option _and_ the grid cursor in the same keystroke). This is
asserted by a dedicated test, not merely implemented.

**SSR.** All DOM writes happen in `connectedCallback`/property
setters, guarded by `this.isConnected`; nothing runs before the
element is actually in a document.

## 7. Accessibility

WAI-ARIA APG Grid pattern (`role="grid"`, explicitly set — see §3).
Roving-tabindex focus management for body cells. The move menu follows
the icon-button-opens-listbox contract every picker helper uses
(`aria-haspopup="listbox"`, `aria-expanded`, `aria-controls`,
`aria-activedescendant` inside the open listbox). State changes are
announced through one live region.

## 8. Acceptance criteria

- §8.1 Renders `<div class="kanban-board">` wrapping a
  `<lily-kanban-table>` whose inner `<table role="grid">` carries
  `aria-label` from `label`.
- §8.2 Renders one header cell per column with its title and, when
  `labels.cardCount` is supplied, a derived card count; absent
  `labels.cardCount`, no count renders.
- §8.3 A column over `wipLimit` carries `data-over-limit` and
  renders `labels.overLimit`'s text; a column under its limit, or with
  no `wipLimit` set, carries neither.
- §8.4 Cards render as a rectangular grid: the body has as many rows
  as the largest column's card count, and shorter columns pad with
  empty cells.
- §8.5 Exactly one body cell (`.kanban-board-td`) carries
  `tabindex="0"` at any time; arrow keys move it and clamp at the
  grid's edges rather than wrapping.
- §8.6 `Home`/`End` move within the current column;
  `Ctrl+Home`/`Ctrl+End` move to the grid's first/last cell.
- §8.7 Enter/Space on a focused card opens that card's own move menu
  (`aria-haspopup="listbox"`, `aria-expanded` toggles, a
  `role="listbox"` of destination columns appears).
- §8.8 Choosing a destination column in the move menu calls `onMove`
  with the card's id and the destination column's id, closes the
  menu, and returns focus to the move button.
- §8.9 Escape closes the move menu without calling `onMove`.
- §8.10 A pointer drag-and-drop of a card onto another column's cell
  calls `onMove` the same way the keyboard path does.
- §8.11 Every successful move writes an announcement to
  `kanban-board-status` (`aria-live="polite"`) built from
  `labels.moveAnnouncement`; no announcement fires when that label is
  absent.
- §8.12 Extra attributes set on the `<lily-kanban-board>` host are
  copied onto the root `<div>`.
- §8.13 No hardcoded user-facing strings: every label comes from a
  property or a `labels.*` function.

Plus two clauses this port adds beyond the Svelte reference's own
suite, both real risks specific to this catalog's implementation shape
(see §6 and §10):

- Arrow keys inside an open move menu never also move the grid's
  roving-tabindex cursor.
- Closing one card's move menu refocuses that card's own move button,
  never a different card's.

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

## 9. Non-goals

Drag-preview/ghost-element rendering, virtualization, undo/redo,
column reordering, swimlanes, card selection/bulk-move, search/filter,
collapsible columns. See §2 and
[spec/helpers/index.md § kanban-board contract](../../spec/helpers/index.md).

## 10. The move-button shared/last-mounted-ref risk

Every prior catalog's port of this component (React, Vue, Angular,
Blazor) independently found and fixed the same latent bug in the
Svelte reference: its move menu binds a single shared button reference
across every card's icon button, so closing a menu refocuses whichever
card mounted _last_, not the card whose menu just closed — invisible
to the Svelte suite because it only asserts a CSS class, not button
identity.

This implementation has no framework ref-binding sugar at all: each
card's `<lily-icon-button>` host is stored in a `Map<cardId,
HTMLElement>` (`#moveButtonHosts`), keyed by the card's own id, built
fresh on every structural render. `#closeMoveMenu` looks up the real
`<button>` for the SPECIFIC card whose menu was open
(`this.#moveButtonHosts.get(cardId)`), never a "last one built"
reference — there is no single shared variable for it to alias. This
is verified by a dedicated regression test (`kanban-board.test.ts`,
"move-menu button identity, not a shared/last-mounted ref") that opens
and closes card one's menu, then opens and chooses from card two's
menu, and asserts focus lands on card two's own button — confirmed
load-bearing by temporarily reintroducing a "focus the last-built
button" bug and observing the test fail.

## Svelte 0.2.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§8.17–§8.21 there): `readonly`, `canMove` with `labels.moveBlocked`, and Alt+ArrowUp/Down reorder via `onReorder(cardId, toIndex)` with `labels.reorderAnnouncement`. See the Svelte spec for the contract and the SVAR survey (§11).

## Svelte 0.3.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§12 there; clauses §8.22–§8.30): collapsible columns (`collapsedColumns`, `labels.collapseColumn`), add-card buttons (`labels.addCard`, `onAddCard`) and hard limits (`column.strictLimit`).

## Svelte 0.3.0 parity, round 3 (2026-10-14)

Ported from the Svelte canonical spec (§13 there; clauses §8.31–§8.47): `filter` / `compare`, drop position (`onMove`'s optional third argument, `data-drop-target`, in-column drop calls `onReorder`), `card.locked`, Alt+ArrowLeft/Right column move and `cardAttrs`; and the consumer-requested capabilities (Svelte spec §14, clauses §8.48–§8.62): card body, flags, `allowedColumns`, async move (`moveHandler` where the idiom has events), column header/footer, `labels.emptyColumn`, `search`.

## Svelte 0.4.0 parity (2026-10-15)

Ported from the Svelte canonical spec (§15 there; clauses §8.63–§8.83): multi-select and group move, undo, column reordering, swimlanes, drag preview and virtualization. See the Svelte spec for the contract; idiom differences (prop casing, event vs callback, async hooks) follow this package's earlier parity sections.

## Collapsible lanes (2026-10-16)

Ported from the Svelte canonical (its spec "Collapsible lanes", tests §8.91–§8.94). A lane header `<th class="kanban-board-lane" scope="rowgroup" data-lane-id>` holds an optional `.kanban-board-lane-toggle` button (`aria-expanded`, named by `labels.collapseLane(lane, collapsed)`; glyph ▸ / ▾), the title in `.kanban-board-lane-title`, and an optional `.kanban-board-lane-count` (`labels.laneCount(lane, count)`, the lane's cards under the current search/filter). A collapsed lane's header carries `data-collapsed` and the lane contributes no row slots, so a board with every lane collapsed has only headers.

## 11. Typed fields, inline editing, export, hot-path caching (0.6.0, 2026-10-16)

Tests §8.95–§8.108. The data grid's cell types and export, applied to cards.

- **Typed fields**: `fields` is a list of `{ id, header, type?, options?, numberFormat?, dateFormat?, parse?, exportValue?, exportable?, editable?, editLabel? }`, read from `card.values[id]`.
  `type` is a data-grid cell type (`text`, `number`, `link`, `date`, `time`, `time-zone`, `select`, `radio`, `person`, `file`, `rollup`, `formula`); `resolveColumn` fills in the
  type's `format`, `compare` and `exportValue`, once per `fields` / `locale` change. With no `locale` a value shows as stored. A field shows as
  `<span class="kanban-board-card-field" data-field data-type>` holding `.kanban-board-card-field-name` (the header) and the value; a read-only card omits empty fields.
  A `renderCard` property replaces all of this, as it replaces the subtitle and badges.
- **Inline editing**: Setting `onFieldEdit` (called with `{ cardId, fieldId, value, previous }`; the `fieldedit` event carries the same, and `editableFields` turns editing on for a consumer that only listens, since an element cannot see its own listeners) turns it on (and not `readonly`, not a locked card, not `editable: false`). `text`, `number`, `link`, `date`, `time`, `select` and
  `radio` fields edit; the others display and export only. The value becomes a `.kanban-board-field-button` (`tabindex="-1"`, named by the header plus the value); clicking it, or **F2** on the card
  (first editable field), opens `.kanban-board-field-editor` (an `<input>` of the type, or a `<select>` of `options`). **Enter** commits, **Escape** cancels, blur commits, **Tab** / **Shift+Tab** commit and move to the card's next / previous editable field.
  The editor owns its keys (they never reach the grid), and while an IME is composing (`isComposing`, or `keyCode` 229) Enter and Escape belong to the IME. A value that does not fit the
  type (`isInvalidForType`) is refused: the editor stays open and `labels.editInvalid` is announced. An unchanged value reports nothing. `labels.editAnnouncement(card, header, text)`.
  After commit or cancel focus returns to the card.
- **Export**: `labels.exportCsv` / `exportTsv` / `exportExcel` each gate a `.kanban-board-export-button` (`data-kanban-export-format`) inside a `.kanban-board-export` group named by `labels.export`;
  none renders without `labels.exportHeaders` (there is no English header). The file holds one row per card, column by column in display order: title, column, then — when given — lane (with `lanes`),
  subtitle, badges (`; ` joined) and flag, then every `exportable` field (typed values stay numbers, booleans and dates; the rest is the text shown). `exportScope`: `"view"` (default, what the search and filter leave)
  or `"selected"`. `exportFilename` is the base name. Spreadsheet-formula text is defused. `onExport` (given `{ format, filename, cardCount, blob }`; the `exportfile` event carries the same) may return `false` to take over the download;
  otherwise the file is saved and `labels.exportAnnouncement(format, cardCount, filename)` is announced. The buttons are disabled with nothing to export. `export-data.ts` and `cell-types.ts` are copies of the data grid's.
- **Hot path**: selection is a `Set`, and a row's slot index comes from a map built once per layout, so a render does no per-cell scan of `selected` or `slots`.

## 18. Search (0.7.0, 2026-10-17)

Tests §8.110–§8.118. Shared across the data grid, kanban board, Gantt chart and calendar (`search-text.ts`, a pure module with its own tests: `foldText`, `searchTerms`, `matchesSearch`, `highlightSegments`).

- **Words**: a query is split on whitespace; every word must appear (AND), in any order, ignoring case and diacritics ("cafe" finds "Café"). A blank query matches everything.
- **In the kanban board**: `search` (a property; `labels.search` names the field) narrows the cards. The default text is the card's label, subtitle, badges and every typed field's text. Matches in the title are wrapped in `<mark class="kanban-board-match">` (link titles too); `labels.searchAnnouncement(matches, total)` is announced; Escape in the field clears it.
- Highlighting uses `<mark>` only while a search is active and works on the original text (never the folded one); where folding would change a string's length it marks nothing rather than the wrong span.

## Export: copy to clipboard (0.7.0, 2026-10-17)

- **Copy to clipboard**: `labels.copy` names a button (`data-…-export-format="copy"`; for the kanban board, Gantt chart and calendar it also needs `labels.exportHeaders`, like the downloads) that puts exactly what a download would hold — the same cards, scope and order, header row first — on the clipboard as tab-separated text (`toClipboardText`: no byte-order mark, formula text defused), ready to paste into a spreadsheet. `copyToClipboard` uses the async Clipboard API and falls back to a `copy` event that carries the text (`execCommand("copy")`), so it also works in a modal dialog and never moves focus; it never throws. `labels.copyAnnouncement(rowCount)` is announced, `labels.copyFailed` when neither path worked, and `onCopy({ text, rowCount })` may return `false` to take over (nothing is copied).

## Keyboard: page keys and type-ahead (0.7.0, 2026-10-17)

- **PageUp / PageDown** move the cursor ten rows (a `virtualize` page when virtualized), clamping at the ends.
- **Type-ahead**: letters typed in quick succession move to the next card in the focused column whose label starts with them. A lone `x` stays the select shortcut when `selectable`; it joins a prefix already in progress. A Ctrl, Alt or Meta key, and an unmatched prefix, do nothing.

The matching is the pure `typeahead.ts` (`isTypeaheadKey`, `nextTypeaheadState`, `findTypeaheadMatch`), shared by the three grids and tested on its own.

## In-place edit: validation, undo and redo (0.7.0, 2026-10-17)

- **Field `validate(value, values)`** refuses a value of the right type that is not acceptable (a negative estimate): return the reason. The editor stays open with `aria-invalid="true"` (cleared as soon as the user types again) and `labels.editRefused(card, header, reason)` is announced, falling back to `labels.editInvalid`.
- With `undoable`, Ctrl/Cmd+Z takes back a **move** first while there is one, then field edits.
- **Undo and redo**: every accepted edit is remembered (the latest 100). Ctrl/Cmd+Z puts the earlier value back and Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies one, both **through `onFieldEdit` and the `fieldedit` event** with the restored value and the one it replaced — the consumer owns the data, so an undo is reported like an edit, and an undo is not itself recorded. A new edit ends the redo chain. Inside a field editor the browser's own undo is left alone; nothing happens in a `readonly` component or without `onFieldEdit` and the `fieldedit` event. `labels.fieldUndoAnnouncement(card, header, text)` / `labels.fieldRedoAnnouncement(card, header, text)` are announced. The stacks are the pure `edit-history.ts` (`recordEdit`, `undoEdit`, `redoEdit`, `historyKey`).
- **Never over a later change** (P98-T5): undo applies only while the card still holds what the edit left and the field can still be edited (its card locked, for one), and redo only while it holds what the undo left. Otherwise the step is dropped, `onFieldEdit` is not called, and `labels.fieldUndoSkipped(card, field)` is announced when you give it. Write each edit into your cards, as the value now is read from them.
- **A save that can fail** (P89-T1b): `onFieldEdit` and `onTitleEdit` may return a promise. Until it settles the field or title is `aria-busy`, its editor stays open and read-only, and `labels.savingEdit(card, header)` is announced; one save runs at a time. If it rejects, the draft stays with `labels.saveFailed(card, header)` beside it, or your own text if you reject with a string, and Enter tries again. An `Error`'s message is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded. A title uses `labels.savingTitle(title)` and `labels.saveTitleFailed(title)`. A listener for the `fieldedit` or `titleedit` event cannot return anything, so an app that saves slowly sets the properties. Tests: `slow-save.test.ts`.
- **A click while editing** (P89-T1c): pressing another control of the component with a mouse or a finger leaves the editor, but the edit is saved, and the editor closed, only when that click arrives, just before the control acts on it. So nothing moves under the pointer and the click is not lost. A press that ends without a click (a drag, a context menu, a release elsewhere) saves straight after; Tab, or a press elsewhere on the page, saves at once.

## Drop cue, labels and direction (0.7.0, 2026-10-17)

- **A live "can't drop here" cue.** While a card is dragged, the cell under the pointer carries `data-drop-target` if it would accept the card, and `data-drop-blocked` (not `data-drop-target`) if `canMove`, `allowedColumns` or a full strict WIP limit would refuse it. A refused `dragover` is not cancelled and sets `dropEffect` to `none`, so the browser shows its own not-allowed cursor; an accepted one is cancelled and sets `move`. The cues clear on leave, drop and drag end. The reference themes outline an accepted cell with a dashed ring and stripe a refused one. This is the live twin of the announcement `labels.moveBlocked` makes after a refused keyboard move; a server-side refusal (a 422) still snaps the card back through `onMove` rejecting.
- **Every label is overridable.** All visible and spoken text is in `labels` (`emptyColumn`, `addCard`, `collapseColumn`, `laneCount`, the announcements and the rest); the only literal in the markup is the decorative `+` glyph of the add-card button, which has its accessible name from `labels.addCard`. A complete Chinese bundle is tested to leave no English in the DOM.
- **Right-to-left.** The horizontal arrows are visual: in a right-to-left layout ArrowLeft goes to the next column, and Alt+ArrowLeft/Right (move the card) and Alt+Shift+ArrowLeft/Right (move the column) follow the arrow. Vertical keys, Home, End and the page keys are unchanged. `isRtl` / `logicalKey` are exported.
- Tests §8.137–§8.148.

## Moving a card by touch (P81-T1, 2026-12-13)

Decision (shared with the Svelte package, its spec §16): **the Move button is the touch path, so a board that can move
cards must name it** with `labels.moveButton`. Native HTML5 drag and drop does not start from a touch in most phone
browsers, and a phone has no keyboard for Enter or Space on a card's cell, so without the button a touch-screen user
cannot move a card at all (WCAG 2.5.7). A long-press pointer drag was not built. This package has no development-warning
channel, so the rule is documented here and in the usage docs rather than warned at run time.

## Scrolling while dragging (P81-T4, 2026-12-13)

Chromium scrolls a container when a dragged card is held near its edge; WebKit and Firefox do not, so on a narrow window
a card could not be dragged to a column out of view. While a card is dragged, each cell `dragover` calls `edgeScroll`. The scrolling is the shared `drag-edge-scroll.ts`: the nearest
container that can scroll on each axis (the board, its scroll area, a consumer's wrapper, or the page) moves by a step
that grows as the pointer nears its edge, within a band of at most 48 CSS pixels or a quarter of the container. Deltas are
physical, so right-to-left needs nothing extra. Same behaviour as the Svelte package (its spec §17), which is checked in
Chromium, WebKit and Firefox by the SvelteKit app's `e2e/task-board-drag.spec.ts`.

## Focus survives a redraw (P97-T15, 2026-12-18)

This element redraws by replacing its content, which would send focus to the page when new cards arrive. Every redraw gives focus back to the
replacement of the control that had it (a cell, a button inside one, or the search field with its caret), and to the cursor's cell
when that control is gone. Focus elsewhere on the page is never taken. Tests §8.154–§8.155.
