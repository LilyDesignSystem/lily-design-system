# KanbanBoard — Specification (Nunjucks helper)

Canonical contract for `@lilydesignsystem/nunjucks-kanban-board`. Ports
[the Svelte canonical's spec](../../lily-design-system-svelte-kanban-board/spec/index.md)
(proposed 2026-09-21 in
[spec/helpers/index.md § kanban-board contract](../../spec/helpers/index.md))
to this catalog's macro + client.js architecture. The DOM contract and
behaviour match clause-for-clause; only the framework idioms — and the
handful of documented deviations §4 covers — differ.

## 1. Purpose

A headless control that turns a set of cards and columns into an
interactive kanban board: cards move between columns by pointer
drag-and-drop or, independently, by a keyboard-accessible per-card
"Move to…" menu — never drag-only. WAI-ARIA APG Grid roving-tabindex
keyboard navigation. The macro renders the markup; `kanban-board.client.js`
owns all state and interactive behaviour, the same server/client split
every helper in this catalog follows.

## 2. Scope

In scope: rendering a board from `columns`/`cards` data, pointer
drag-and-drop between columns, a keyboard-accessible move menu per
card, WIP (work-in-progress) limits with a warning state, derived card
counts, APG grid roving-tabindex keyboard navigation, and `aria-live`
move announcements.

Out of scope (v1 non-goals, not silent gaps — see §9): drag-preview/
ghost-element rendering, virtualization, undo/redo, column reordering,
swimlanes, card selection/bulk-move, search/filter, collapsible
columns. Each either requires real visual/layout ownership that
conflicts with "no bundled CSS, no rendering opinion," or is a
v2-sized feature better designed once v1 ships and is exercised in a
real app. Matches the Svelte canonical's own non-goal list exactly.

## 3. Composition

`kanban-board.njk` imports, unmodified, a real npm dependency's
macros: `@lilydesignsystem/nunjucks-headless`'s kanban-table family
(`kanbanTable`, `kanbanTableHead`, `kanbanTableBody`, `kanbanTableRow`,
`kanbanTableTh`, `kanbanTableTd`) — the same "depend on, don't vendor"
rule the Svelte canonical follows for `KanbanTable`. `kanban-table`'s
own `<table role="grid">` role is NOT a macro default — this macro
sets `attributes: {role: "grid"}` explicitly on every call, since none
of the headless table-family macros set one themselves.

Unlike the Svelte canonical (which also composes headless `IconButton`/
`Listbox` for the move-menu popup), this macro renders the move
button and move listbox itself as plain HTML — there is no headless
`IconButton`/`Listbox` MACRO pair in this catalog (those are Svelte
components); `kanban-board.client.js` instead composes
`@lilydesignsystem/nunjucks-listbox-behavior`'s `createListboxKeyboard`
for the move listbox's own APG keyboard contract, the same shared
module every picker helper's `client.js` already depends on.

## 4. Macro parameters and Nunjucks deviations

A Nunjucks macro cannot evaluate a callback prop. Every deviation below
follows an established precedent elsewhere in this catalog (see
`kanban-board.njk`'s own header comment for the full reasoning):

| Svelte prop                                                   | Nunjucks shape                                                                | Rule                                                                                                                                                                           |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `cardLabel: (card) => string`                                 | not a macro param                                                             | Always renders `card.title`. Resolve the display text on the card data itself before calling the macro — mirrors `share-picker`'s "pass the already-resolved value" precedent. |
| `labels.cardCount: (count) => string`                         | `labels.cardCount` — template string, `{count}` token                         | e.g. `"{count} cards"`. Substituted via the `replace` filter.                                                                                                                  |
| `labels.overLimit: (count, limit) => string`                  | `labels.overLimit` — template string, `{count}`/`{limit}` tokens              | e.g. `"Over limit: {count}/{limit}"`.                                                                                                                                          |
| `labels.moveButton: (card) => string`                         | `labels.moveButton` — template string, `{card}` token                         | e.g. `"Move {card}"`, substituted with the card's title.                                                                                                                       |
| `labels.moveMenuLabel`                                        | `labels.moveMenuLabel` — plain string                                         | Already a plain string in Svelte; no deviation needed.                                                                                                                         |
| `labels.moveAnnouncement: (cardTitle, columnTitle) => string` | `initKanbanBoard(root, {labels: {moveAnnouncement}})` — stays a real function | Never called by the macro: a move only ever happens after hydration, so the announcement is entirely `kanban-board.client.js`'s concern.                                       |
| `onMove: (cardId, toColumnId) => void`                        | `initKanbanBoard(root, {onMove})` — client.js init option                     | Same reasoning as `moveAnnouncement`.                                                                                                                                          |

Every `labels.*` field stays optional; its presence gates the
control/text it names, matching every other Lily helper's i18n-clean
convention — absence means "" / no render, never a baked-in English
string.

Params (single `opts` object):

| Param        | Type                            | Required | Default                 |
| ------------ | ------------------------------- | -------- | ----------------------- |
| `label`      | `string`                        | yes      | —                       |
| `columns`    | `array<{id, title, wipLimit?}>` | yes      | —                       |
| `cards`      | `array<{id, columnId, title}>`  | yes      | —                       |
| `caption`    | `string`                        | no       | —                       |
| `labels`     | `object` (see table above)      | no       | `{}`                    |
| `name`       | `string`                        | no       | `"board"`               |
| `id`         | `string`                        | no       | `"kanban-board-{name}"` |
| `classes`    | `string`                        | no       | —                       |
| `attributes` | `object`                        | no       | —                       |

Card order within a column follows the order cards appear in the
`cards` array — matches the Svelte canonical.

Custom move-button glyph: call the macro with a `{% call %}` block; the
block body replaces the default glyph inside EVERY card's move button
(one macro invocation renders the whole board, so there is no per-card
override — a documented Nunjucks-shape limitation, not a bug).

## 5. Implementation notes — Nunjucks scoping

Every nested composition in `kanban-board.njk` is built with plain
macro-call expressions (`{{ someMacro(args) }}`) and each headless
macro's `html`/`attributes` params, NEVER Nunjucks' `{% call %}` block
form for structural nesting. A variable introduced with `{% set %}` in
an enclosing macro body is NOT visible inside a nested
`{% call otherMacro() %}...{% endcall %}` body (only that body's own
loop variables and the enclosing macro's OWN parameters are) — a real
Nunjucks scoping trap. Building every level bottom-up as a `| safe`-
marked HTML string, threading every value the leaf needs as an
explicit macro parameter, sidesteps it entirely. See AGENTS.md
"Nunjucks gotchas".

## 6. HTML

```
<div class="kanban-board {classes}" data-lily-kanban-board-root>
  <table class="kanban-table" role="grid" aria-label="{label}">
    <thead class="kanban-table-thead">
      <tr class="kanban-table-row">
        <th class="kanban-table-th" data-over-limit>            <!-- only when column.wipLimit is exceeded -->
          {column.title}
          <span class="kanban-board-count">{cardCount substituted}</span>
          <span class="kanban-board-wip-warning">{overLimit substituted}</span>  <!-- only when over limit -->
        </th>
      </tr>
    </thead>
    <tbody class="kanban-table-tbody">
      <tr class="kanban-table-row">
        <td class="kanban-table-td" data-row data-col tabindex>   <!-- tabindex=0 only at [0,0] -->
          <span class="kanban-board-card-title" draggable="true">{card.title}</span>
          <button class="kanban-board-move-button" aria-haspopup="listbox" aria-expanded="false">…</button>
          <ul class="kanban-board-move-list" role="listbox" hidden>  <!-- always rendered, hidden -->
            <li class="kanban-board-move-option" role="option">{destinationColumn.title}</li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
  <p class="kanban-board-status" aria-live="polite"></p>
</div>
```

Unlike the Svelte canonical's `{#if openCardId === card.id}` block,
every card's move button and move listbox render UNCONDITIONALLY at
SSR time (hidden via the `hidden` attribute and `aria-expanded="false"`)
— there is no server-side notion of "the menu that happens to be
open." This is also why the shared-ref regression described in §10
cannot occur here: every card's move button is a distinct, stable DOM
node from first render onward.

## 7. Behaviour

**Rendering.** Cards are grouped by `columnId` and rendered as a
rectangular grid: the number of body rows equals the largest column's
card count, and a column with fewer cards pads its remaining rows with
empty `<td>` cells — the same "sparse but rectangular" trade-off
documented in spec/helpers/index.md.

**Card move — pointer.** Native HTML5 drag-and-drop: a card's title
span is `draggable`; dropping it on another column's cell moves it
there via the same `onMove` callback the keyboard path uses.
Supplementary, not primary.

**Card move — keyboard.** Enter/Space on a focused card cell opens
that card's own "Move to…" menu — a `<ul role="listbox">`, its APG
keyboard contract (arrow move/clamp, Home/End, Escape, Tab-out) owned
by `@lilydesignsystem/nunjucks-listbox-behavior`'s
`createListboxKeyboard`, one controller per card. Choosing a
destination column calls `onMove`, closes the menu, returns focus to
THAT card's own move-button (never a shared "last opened" reference —
see §10), and announces the result. Escape closes without moving.

**WIP limits.** `column.wipLimit`, when set (including `0`), is
compared against that column's current card count; a column at or
over its limit carries `data-over-limit` on its header cell and
renders `labels.overLimit`'s substituted text — rendered only when
`labels.overLimit` is supplied.

**Announcements.** Every move writes a string to a single
`kanban-board-status` `aria-live="polite"` region, built from
`labels.moveAnnouncement` — never a hardcoded sentence.

**Keyboard.** WAI-ARIA APG Grid pattern: exactly one body cell carries
`tabindex="0"` at a time. `ArrowUp`/`ArrowDown` move within a column
and clamp; `ArrowLeft`/`ArrowRight` move across columns and clamp;
`Home`/`End` jump to the first/last row of the current column;
`Ctrl+Home`/`Ctrl+End` jump to the grid's first/last cell; `Enter`/
`Space` opens the focused card's move menu.

**SSR.** The macro is pure — same `opts` in, same HTML out — and emits
`cards` in their given order with every move menu closed. None of the
interactive behaviour above works until `kanban-board.client.js` runs
and `autoInit()`/`initKanbanBoard()` is called — the same real, real,
documented no-JS regression every other picker in this catalog
accepts.

## 8. Accessibility

WAI-ARIA APG Grid pattern (`role="grid"`, set explicitly by this
macro). Roving-tabindex focus management for body cells. The move menu
follows the exact icon-button-opens-listbox contract every preference
picker uses (`aria-haspopup="listbox"`, `aria-expanded`,
`aria-controls`, an APG listbox inside). State changes are announced
through one live region.

## 9. Acceptance criteria

- §9.1 Renders `<div class="kanban-board">` wrapping a `<table
role="grid">` whose `aria-label` comes from `label`.
- §9.2 Renders one header cell per column with its title and, when
  `labels.cardCount` is supplied, a derived card count.
- §9.3 A column over `wipLimit` (including exactly `0`) carries
  `data-over-limit` and renders `labels.overLimit`'s substituted text;
  a column under its limit, or with no `wipLimit` set, carries
  neither.
- §9.4 Cards render as a rectangular grid: the body has as many rows
  as the largest column's card count, and shorter columns pad with
  empty cells rather than shifting other columns' rows.
- §9.5 Exactly one body cell (`.kanban-table-td`) carries
  `tabindex="0"` at any time; arrow keys move it and clamp at the
  grid's edges rather than wrapping.
- §9.6 `Home`/`End` move within the current column; `Ctrl+Home`/
  `Ctrl+End` move to the grid's first/last cell.
- §9.7 Enter/Space on a focused card opens that card's own move menu
  (`aria-haspopup="listbox"`, `aria-expanded` toggles, a
  `role="listbox"` of destination columns appears).
- §9.8 Choosing a destination column in the move menu calls `onMove`
  with the card's id and the destination column's id, closes the
  menu, and returns focus to THAT card's own move button — never a
  different card's (see §10).
- §9.9 Escape closes the move menu without calling `onMove`.
- §9.10 A pointer drag-and-drop of a card onto another column's cell
  calls `onMove` the same way the keyboard path does.
- §9.11 Every successful move writes an announcement to
  `kanban-board-status` (`aria-live="polite"`) built from
  `labels.moveAnnouncement`; no announcement fires when that label is
  absent.
- §9.12 Extra attributes spread onto the root `<div>`.
- §9.13 No hardcoded user-facing strings: every label comes from a
  macro param or a `labels.*` template string/function.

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

Nunjucks deviation: the board is server-rendered and the client never rebuilds it, so a move cannot carry focus to the card's new column — the page re-renders it. Focus returns to the card's own button (or cell) in place.

## 10. Shared-ref regression (rigor note)

Every other framework catalog's port of this component (React, Vue,
Angular, Blazor, Web Components, HTML) independently found and fixed
the same latent bug in the Svelte canonical: its move-menu binds a
SINGLE shared button reference (`bind:this={moveButtonEl}`) across
every card, so closing one card's menu can refocus whichever card's
button mounted LAST, not the card whose own menu closed.

That bug's precondition — multiple cards sharing one mutable "the
button" variable — cannot occur in this port BY CONSTRUCTION:
`kanban-board.njk` renders one real, permanent DOM node per card at
SSR time (§6), and `kanban-board.client.js` keeps one controller per
card in a `Map` keyed by the card's own id, always looking a card's
button up by ITS id, never through a single "last opened/mounted"
variable. `kanban-board.test.ts`'s "shared-ref regression" describe
block opens and closes two different cards' menus in sequence and
asserts each one refocuses its own button — proven load-bearing by
deliberately reintroducing a single shared variable and confirming the
test fails.

## 11. Relationship to the headless layer and other helpers

`kanban-board.njk` composes two different dependencies: the structural
kanban-table macro family (matching `data-grid`'s relationship to
`data-table` in this catalog) and `@lilydesignsystem/nunjucks-listbox-
behavior`'s `createListboxKeyboard` for the move-menu's own APG
keyboard contract (the same shared module every picker helper already
depends on). Follows every other helper's established rules: headless
(no bundled CSS), SSR-safe, i18n-clean (label-presence gates each
control), macro + client.js architecture throughout.

## Svelte 0.2.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§8.17–§8.21 there): `readonly`, `canMove` with `labels.moveBlocked`, and Alt+ArrowUp/Down reorder via `onReorder(cardId, toIndex)` with `labels.reorderAnnouncement`. See the Svelte spec for the contract and the SVAR survey (§11).

## Svelte 0.3.0 parity (2026-10-14)

Ported from the Svelte canonical spec (§12 there; clauses §8.22–§8.30): collapsible columns (`collapsedColumns`, `labels.collapseColumn`), add-card buttons (`labels.addCard`, `onAddCard`) and hard limits (`column.strictLimit`).

## Svelte 0.3.0 parity, round 3 (2026-10-14)

Ported from the Svelte canonical spec (§13 there; clauses §8.31–§8.47): `filter` / `compare`, drop position (`onMove`'s optional third argument, `data-drop-target`, in-column drop calls `onReorder`), `card.locked`, Alt+ArrowLeft/Right column move and `cardAttrs`; and the consumer-requested capabilities (Svelte spec §14, clauses §8.48–§8.62): card body, flags, `allowedColumns`, async move (`moveHandler` where the idiom has events), column header/footer, `labels.emptyColumn`, `search`.

## Svelte 0.4.0 parity (2026-10-15)

Ported from the Svelte canonical spec (§15 there; clauses §8.63–§8.83): multi-select and group move, undo, column reordering, swimlanes, drag preview and virtualization. See the Svelte spec for the contract; idiom differences (prop casing, event vs callback, async hooks) follow this package's earlier parity sections.

Nunjucks differences (the board is server-rendered; the client script wires it in place): `selectable`, `selected`, `undoable`, `movableColumns`, `columnOrder`, `lanes` and `virtualize` are macro params, `labels.undo` a plain string; the callbacks (`onSelectionChange`, `onColumnOrderChange`, `dragPreviewText`) and the function labels are `initKanbanBoard` options. The client reorders columns in place and windows the rows by taking them out of the DOM between spacer rows. The client never sees the consumer's data, so an undo calls `onMove(cardId, fromColumnId)` without checking the card is still where the move left it. Lane id is `onMove`'s fourth argument.

## Collapsible lanes (2026-10-16)

Ported from the Svelte canonical (its spec "Collapsible lanes", tests §8.91–§8.94). A lane header `<th class="kanban-board-lane" scope="rowgroup" data-lane-id>` holds an optional `.kanban-board-lane-toggle` button (`aria-expanded`, named by `labels.collapseLane(lane, collapsed)`; glyph ▸ / ▾), the title in `.kanban-board-lane-title`, and an optional `.kanban-board-lane-count` (`labels.laneCount(lane, count)`, the lane's cards under the current search/filter). A collapsed lane's header carries `data-collapsed` and the lane contributes no row slots, so a board with every lane collapsed has only headers. Nunjucks: the toggle and count are macro-rendered with template-string labels (the client never sees the consumer's lane data); collapsing hides the lane's `<tr>`s (`hidden`) rather than removing them, and `moveFocus` steps over hidden rows so the roving tab stop never lands in one.

## 12. Typed fields, inline editing, export (0.6.0, 2026-10-16)

Tests §8.95–§8.108. The data grid's cell types and export, applied to cards.

- **Typed fields**: `fields` is a list of `{ id, header, type?, options?, numberFormat?, dateFormat?, parse?, exportValue?, exportable?, editable?, editLabel? }`, read from `card.values[id]`.
  `type` is a data-grid cell type (`text`, `number`, `link`, `date`, `time`, `time-zone`, `select`, `radio`, `person`, `file`, `rollup`, `formula`); `resolveColumn` fills in the
  type's `format`, `compare` and `exportValue`, once per `fields` / `locale` change. With no `locale` a value shows as stored. A field shows as
  `<span class="kanban-board-card-field" data-field data-type>` holding `.kanban-board-card-field-name` (the header) and the value; a read-only card omits empty fields.
  A card `renderCard` is not available in Nunjucks (no callbacks): it replaces all of this, as it replaces the subtitle and badges.
- **Inline editing**: The macro's `editableFields` turns it on; the client option `onFieldEdit({ cardId, fieldId, value, previous })` reports each accepted edit; it applies (and not `readonly`, not a locked card, not `editable: false`). `text`, `number`, `link`, `date`, `time`, `select` and
  `radio` fields edit; the others display and export only. The value becomes a `.kanban-board-field-button` (`tabindex="-1"`, named by the header plus the value); clicking it, or **F2** on the card
  (first editable field), opens `.kanban-board-field-editor` (an `<input>` of the type, or a `<select>` of `options`). **Enter** commits, **Escape** cancels, blur commits, **Tab** / **Shift+Tab** commit and move to the card's next / previous editable field.
  The editor owns its keys (they never reach the grid), and while an IME is composing (`isComposing`, or `keyCode` 229) Enter and Escape belong to the IME. A value that does not fit the
  type (`isInvalidForType`) is refused: the editor stays open and `labels.editInvalid` is announced. An unchanged value reports nothing. `labels.editAnnouncement(card, header, text)`.
  After commit or cancel focus returns to the card.
- **Export**: `labels.exportCsv` / `exportTsv` / `exportExcel` each gate a `.kanban-board-export-button` (`data-kanban-export-format`) inside a `.kanban-board-export` group named by `labels.export`;
  none renders without `labels.exportHeaders` (there is no English header). The file holds one row per card, column by column in display order: title, column, then — when given — lane (with `lanes`),
  subtitle, badges (`; ` joined) and flag, then every `exportable` field (typed values stay numbers, booleans and dates; the rest is the text shown). `exportScope`: `"view"` (default, what the search and filter leave)
  or `"selected"`. `exportFilename` is the base name. Spreadsheet-formula text is defused. the client option `onExport({ format, filename, cardCount, blob })` (the `exportfile` event carries the same) may return `false` to take over the download;
  otherwise the file is saved and `labels.exportAnnouncement(format, cardCount, filename)` is announced. The buttons are disabled with nothing to export. `export-data.ts` and `cell-types.ts` are copies of the data grid's.

  **Nunjucks idioms.** `fields`, `locale`, `editableFields`, `exportFilename`, `exportScope` and the labels are macro params; the board's data (columns, lanes, cards with their `values`, fields, the label templates) is written into the root's `data-lily-kanban-board-config` attribute, which the client reads. Nothing crosses the macro boundary as a function: label functions are template strings (`labels.exportAnnouncement` with `{count}`, `{format}`, `{filename}`; `labels.editAnnouncement` with `{card}`, `{field}`, `{value}`; `labels.editInvalid` with `{card}`, `{field}`), `labels.exportHeaders` is an object of plain strings, and a field's `parse` / `exportValue` functions go through the client option `fieldHooks` (`{ [fieldId]: { parse, exportValue } }`). The server renders each value raw (a select's option label); the client formats it by type once it runs. A macro cannot see a client listener, so `editableFields` stands in for the other catalogs' `onFieldEdit` / `field-edit` listener; the client option `onFieldEdit` and the `fieldedit` event report each accepted edit, and `onExport` / the `exportfile` event report the file (`onExport` returning `false` takes over the download). The client keeps its own copy of the data, so an accepted edit shows at once; there is no `v-model`-style round trip.

## Search, copy, keyboard, validation and undo (0.7.0)

- Added search: `labels.search` renders a field that keeps the cards by title, subtitle, badges and field text; every typed word must appear (any order), ignoring case and diacritics; matches are marked with `<mark class="mark kanban-board-match">`; `labels.searchAnnouncement` announces the count; Escape clears.
- Added PageUp / PageDown, type-ahead on card titles in the focused column, and right-to-left arrow keys (`isRtl`, `logicalKey`; `gridMove` from `shared/`).
- Added copy to the clipboard: `labels.copy` renders a button that puts the export (header row first, tab-separated) on the clipboard; `labels.copyAnnouncement`, `labels.copyFailed`, the client option `onCopy({ text, rowCount })` (return `false` to take over) and the `copy` event.
- Added field `validate` (the editor stays open with `aria-invalid`; `labels.editRefused` announces the reason) and undo / redo of field edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) reported through `onFieldEdit` and the `fieldedit` event; `labels.fieldUndoAnnouncement` / `fieldRedoAnnouncement`.
- **Not on a locked card** (P98-T5): an undo or redo whose card was locked since is dropped, and `labels.fieldUndoSkipped` (tokens `{card}`, `{field}`) is announced when you give it.
- **A save that can fail** (P89-T1b): the client options `onFieldEdit` and `onTitleEdit` may return a promise. Until it settles the field or title is `aria-busy`, its editor stays open and read-only, and `labels.savingEdit` (tokens `{card}`, `{field}`) is announced; one save runs at a time. If it rejects, the draft stays with `labels.saveFailed` (tokens `{card}`, `{field}`) beside it, or your own text if you reject with a string, and Enter tries again. An `Error`'s message is never shown. An undo or redo waits and can fail too, and stays on its stack until it has succeeded. A title uses `labels.savingTitle` (token `{title}`) and `labels.saveTitleFailed` (token `{title}`). A listener for the `fieldedit` or `titleedit` event cannot return anything, so an app that saves slowly sets the option. Tests: `slow-save.test.ts`.
- **A click while editing** (P89-T1c): pressing another control of the component with a mouse or a finger leaves the editor, but the edit is saved, and the editor closed, only when that click arrives, just before the control acts on it. So nothing moves under the pointer and the click is not lost. A press that ends without a click (a drag, a context menu, a release elsewhere) saves straight after; Tab, or a press elsewhere on the page, saves at once.
- Added a live drop cue: a card dragged over a cell its `canMove`, `allowedColumns` or strict WIP limit would refuse puts `data-drop-blocked` on the cell (not `data-drop-target`) and the browser shows its not-allowed cursor.
- Not yet ported from the Svelte package: the headless `SearchInput` / `Mark` composition (the client builds the same markup by hand), filter.

## Moving a card by touch (P81-T1, 2026-12-13)

Decision (shared with the Svelte package, its spec §16): **the Move button is the touch path, so a board that can move
cards must name it** with `labels.moveButton`. Native HTML5 drag and drop does not start from a touch in most phone
browsers, and a phone has no keyboard for Enter or Space on a card's cell, so without the button a touch-screen user
cannot move a card at all (WCAG 2.5.7). A long-press pointer drag was not built. This package has no development-warning
channel, so the rule is documented here and in the usage docs rather than warned at run time.

## Scrolling while dragging (P81-T4, 2026-12-13)

Chromium scrolls a container when a dragged card is held near its edge; WebKit and Firefox do not, so on a narrow window
a card could not be dragged to a column out of view. While a card is dragged, the root's `dragover` listener calls `edgeScroll` for the cell under the pointer. The scrolling is the shared `drag-edge-scroll.ts`: the nearest
container that can scroll on each axis (the board, its scroll area, a consumer's wrapper, or the page) moves by a step
that grows as the pointer nears its edge, within a band of at most 48 CSS pixels or a quarter of the container. Deltas are
physical, so right-to-left needs nothing extra. Same behaviour as the Svelte package (its spec §17), which is checked in
Chromium, WebKit and Firefox by the SvelteKit app's `e2e/task-board-drag.spec.ts`.
