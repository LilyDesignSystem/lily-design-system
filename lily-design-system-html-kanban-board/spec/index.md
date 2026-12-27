# `<kanban-board>` — Specification

Single source of truth for the `@lilydesignsystem/html-kanban-board` HTML
helper. This file drives implementation, testing, and documentation:
anything not in this spec is out of scope; anything in this spec must be
exercised by a test.

Ported from the canonical Svelte helper
[`@lilydesignsystem/svelte-kanban-board`](../../lily-design-system-svelte-kanban-board/spec/index.md).
Per `AGENTS/helpers.md` the Svelte side wins on behaviour; this file
records the vanilla-custom-element idiom and the places the API shape
could not be carried over verbatim (§4 property-only members, §10 the
move-menu button-identity fix).

Sibling files:

- `kanban-board.ts` — the implementation (custom-element class)
- `kanban-board.test.ts` — vitest + jsdom spec exercising every clause in §8
- `index.ts` — barrel re-export + side-effectful registration
- `index.md` — user-facing guide

## 1. Purpose

A headless control that turns a set of cards and columns into an
interactive kanban board: cards move between columns by pointer
drag-and-drop or, independently, by a keyboard-accessible per-card
"Move to…" menu — never drag-only (WCAG 2.5.7; Atlassian's Pragmatic
Drag and Drop accessibility research, cited by the Svelte canonical).
WAI-ARIA APG Grid roving-tabindex keyboard navigation. The element owns
state and behaviour; it does not own the grid's visual styling.

## 2. Scope

In scope: rendering a board from `columns`/`cards` data, pointer
drag-and-drop between columns, a keyboard-accessible move menu per card,
WIP (work-in-progress) limits with a warning state, derived card counts,
APG grid roving-tabindex keyboard navigation, and an `aria-live` move
announcement region.

Out of scope (v1 non-goals, identical to the Svelte canonical's §2, not
silent gaps): drag-preview/ghost-element rendering, virtualization,
undo/redo, column reordering, swimlanes, card selection/bulk-move,
search/filter, collapsible columns. Each either requires real
visual/layout ownership that conflicts with "no bundled CSS, no
rendering opinion," or is a v2-sized feature better designed once v1
ships and is exercised in a real app.

## 3. Composition

Unlike the Svelte canonical (which composes `@lilydesignsystem/
svelte-headless`'s `KanbanTable` family and `IconButton`/`Listbox` as
real component dependencies), **this catalog's `kanban-table` family in
`@lilydesignsystem/html-headless` is pure markup-CONTRACT documentation**
(`.html` reference templates plus `.md` naming tables under
`lily-design-system-html-headless/components/kanban-table*.html` and
`AGENTS/components-helpers/kanban-table.md`) — there is no `KanbanTable`
JS class to import or instantiate. `<kanban-board>` therefore builds the
documented class names and structure by hand:

| Contract slug       | Rendered as                                |
| ------------------- | ------------------------------------------ |
| `kanban-table`      | `<table class="kanban-table" role="grid">` |
| `kanban-table-head` | `<thead class="kanban-table-head">`        |
| `kanban-table-body` | `<tbody class="kanban-table-body">`        |
| `kanban-table-row`  | `<tr class="kanban-table-row">`            |
| `kanban-table-th`   | `<th class="kanban-table-th">`             |
| `kanban-table-td`   | `<td class="kanban-table-td">`             |

The contract's own accessibility note is "Implicit table role" (i.e.
none) — `<kanban-board>` sets `role="grid"` itself with no override to
resolve. Every element is built exclusively via
`document.createElement`/`appendChild`, never `innerHTML` or a template
string: a `thead`/`tbody`/`tr`/`th`/`td` start tag is silently dropped by
the HTML parser whenever it isn't already inside a real `<table>`'s own
insertion mode — true for `innerHTML` assignment exactly as for literal
light-DOM children.

The per-card move menu reuses `@lilydesignsystem/html-headless`'s
`ListboxController` (`components/listbox-controller.js`) for its
keyboard behaviour — the exact module `theme-picker` composes for its
own dropdown (see `theme-picker.ts`'s `#openMoveMenu`-equivalent
`openList()`/`#listboxController` for the established usage pattern).
The move menu's own markup (a hand-built `<ul role="listbox">` /
`<li role="option">` popup) is built the same way every picker in this
catalog builds its own dropdown — there is no fixed-tag autonomous
custom element that could stand in for it (see
[spec/helpers/index.md § Composition with the headless layer](../../spec/helpers/index.md)
for why).

## 4. API surface

Unlike the Svelte canonical's flat `Props` object, a custom element
cannot receive an array of objects or a function as an HTML attribute.
This mirrors `date-time-picker`'s own §4.3 "property-only members" rule:

**Observed attributes** (string-valued, reflected as properties):
`label` (required — accessible name for the grid), `caption` (optional,
rendered as a `<caption>`), `class` (extra class on the rendered root).

**Property-only members** (set via JS, not HTML attributes):

| Property    | Type                                           | Required | Default      |
| ----------- | ---------------------------------------------- | -------- | ------------ |
| `columns`   | `KanbanColumn[]`                               | yes      | `[]`         |
| `cards`     | `KanbanCard[]`                                 | yes      | `[]`         |
| `cardLabel` | `(card: KanbanCard) => string`                 | no       | `card.title` |
| `onMove`    | `(cardId: string, toColumnId: string) => void` | no       | —            |
| `labels`    | `KanbanLabels`                                 | no       | `{}`         |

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

**Event.** Every move — by pointer or by the move menu — fires a
bubbling, composed `movecard` `CustomEvent` with
`detail: { cardId: string; toColumnId: string }`, paired with the
`onMove` property exactly as `theme-picker`'s `themechange` pairs with
its own callback convention. `onMove` runs first, then the event
dispatches.

## 5. HTML

```html
<kanban-board label="Sprint board">
  <div class="kanban-board {class}">
    <table
      class="kanban-table"
      role="grid"
      aria-label="{label}"
    >
      <caption>
        {caption}
      </caption>
      <!-- only when caption is set -->
      <thead class="kanban-table-head">
        <tr class="kanban-table-row">
          <th
            class="kanban-table-th"
            data-over-limit
          >
            <!-- only when column.wipLimit is exceeded -->
            {column.title}
            <span class="kanban-board-count">{labels.cardCount(count)}</span>
            <!-- only when labels.cardCount -->
            <span class="kanban-board-wip-warning">{labels.overLimit(count, limit)}</span>
            <!-- only when over limit -->
          </th>
        </tr>
      </thead>
      <tbody class="kanban-table-body">
        <tr class="kanban-table-row">
          <td
            class="kanban-table-td"
            data-row="{r}"
            data-col="{c}"
            tabindex="0|-1"
          >
            <!-- named by its content, no aria-label (WCAG 2.5.3); no aria-selected: focus is not selection -->
            <span
              class="kanban-board-card-title"
              draggable="true"
              >{cardLabel(card)}</span
            >
            <button
              class="kanban-board-move-button"
              aria-haspopup="listbox"
              aria-expanded="false|true"
              tabindex="-1"
            >
              …
            </button>
            <ul
              class="kanban-board-move-list"
              role="listbox"
              aria-label="{moveMenuLabel}"
              tabindex="-1"
            >
              <!-- only while open -->
              <li
                class="kanban-board-move-option"
                role="option"
                aria-selected="true|false"
              >
                {destinationColumn.title}
              </li>
            </ul>
          </td>
        </tr>
      </tbody>
    </table>
    <p
      class="kanban-board-status"
      aria-live="polite"
    ></p>
  </div>
</kanban-board>
```

## 6. Behaviour

**Rendering.** Cards are grouped by `columnId` and rendered as a
rectangular grid: the number of body rows equals the largest column's
card count, and a column with fewer cards pads its remaining rows with
empty `.kanban-table-td` cells.

**Card move — pointer.** Native HTML5 drag-and-drop: a card's title
`<span>` is `draggable`; dropping it on another column's cell moves it
there via the same path the keyboard move menu uses. Supplementary, not
primary.

**Card move — keyboard.** Enter/Space on a focused card cell opens that
card's own "Move to…" menu (a hand-built `role="listbox"` popup driven
by `ListboxController` in clamped-cursor mode); choosing a destination
column moves the card, closes the menu, and returns focus to **that
card's own** move button. Escape closes without moving.

**WIP limits.** `column.wipLimit`, when set, is compared against that
column's current card count; a column over its limit carries
`data-over-limit` on its header cell and renders `labels.overLimit`'s
text — rendered only when `labels.overLimit` is supplied. Not enforced
— a styling hook only.

**Announcements.** Every move writes a string to a single
`.kanban-board-status[aria-live="polite"]` region, built from
`labels.moveAnnouncement` — never a hardcoded sentence.

**Keyboard.** WAI-ARIA APG Grid pattern: exactly one body cell carries
`tabindex="0"` at a time. `ArrowUp`/`ArrowDown` move within a column and
clamp; `ArrowLeft`/`ArrowRight` move across columns and clamp;
`Home`/`End` jump to the first/last row of the current column;
`Ctrl+Home`/`Ctrl+End` jump to the grid's first/last cell; `Enter`/
`Space` opens the focused card's move menu.

**Custom-element lifecycle.** No work happens before
`connectedCallback()` — the constructor sets no DOM and reads no
attribute, matching `date-time-picker`'s own SSR-safety rule. Setting
`columns`, `cards`, `cardLabel`, or `labels` triggers a full structural
rebuild (`#render()`), which closes any open move menu — the same
"a structural change closes transient UI" rule `date-time-picker`
applies to its dialog on a structural attribute change.

## 7. Accessibility

WAI-ARIA APG Grid pattern (`role="grid"`, set directly since the
headless `kanban-table` contract specifies no default role). Roving-
tabindex focus management for body cells. The move menu follows the
same icon-button-opens-listbox contract every picker in this catalog
uses (`aria-haspopup="listbox"`, `aria-expanded`, `aria-activedescendant`
inside the open listbox, driven by `ListboxController`). State changes
are announced through one live region.

## 8. Acceptance criteria

- §8.1 Renders `<div class="kanban-board">` wrapping a
  `<table class="kanban-table" role="grid">` whose `aria-label` comes
  from `label`.
- §8.2 Renders one `.kanban-table-th` per column with its title and,
  when `labels.cardCount` is supplied, a derived card count.
- §8.3 A column over `wipLimit` carries `data-over-limit` and
  renders `labels.overLimit`'s text; a column under its limit, or with
  no `wipLimit` set, carries neither.
- §8.4 Cards render as a rectangular grid: the body has as many rows as
  the largest column's card count, and shorter columns pad with empty
  cells rather than shifting other columns' rows.
- §8.5 Exactly one body cell (`.kanban-table-td`) carries `tabindex="0"`
  at any time; arrow keys move it and clamp at the grid's edges rather
  than wrapping.
- §8.6 `Home`/`End` move within the current column; `Ctrl+Home`/
  `Ctrl+End` move to the grid's first/last cell.
- §8.7 Enter/Space on a focused card opens that card's own move menu
  (`aria-haspopup="listbox"`, `aria-expanded` toggles, a
  `role="listbox"` of destination columns appears).
- §8.8 Choosing a destination column in the move menu calls `onMove`
  (and dispatches `movecard`) with the card's id and the destination
  column's id, closes the menu, and returns focus to **that card's
  own** move button (see §10).
- §8.9 Escape closes the move menu without calling `onMove`.
- §8.10 A pointer drag-and-drop of a card onto another column's cell
  calls `onMove` the same way the keyboard path does.
- §8.11 Every successful move writes an announcement to
  `.kanban-board-status` (`aria-live="polite"`) built from
  `labels.moveAnnouncement`; no announcement fires when that label is
  absent.
- §8.12 Any extra HTML attribute a consumer sets directly on the
  `<kanban-board>` element (e.g. `data-testid`) is already present on
  that element without any forwarding step — see §10's deviation note.
- §8.13 No hardcoded user-facing strings: every label comes from a
  property or a `labels.*` function; its absence disables the control
  it names (no count, no warning, no accessible name on the move
  button).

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

Drag-preview/ghost-element rendering, virtualization, undo/redo, column
reordering, swimlanes, card selection/bulk-move, search/filter,
collapsible columns. See §2 and
[spec/helpers/index.md § kanban-board contract](../../spec/helpers/index.md)
for the reasoning behind each.

## 10. Deviations from the Svelte canonical

1. **No `KanbanTable`/`IconButton`/`Listbox` component dependency.**
   This catalog's headless layer ships markup-contract `.html` files,
   not JS classes (see §3) — `<kanban-board>` builds the documented
   class names by hand instead of composing a component.

2. **`columns`/`cards`/`cardLabel`/`onMove`/`labels` are property-only,
   not attributes.** Custom-element attributes are strings; arrays of
   objects and functions cannot round-trip through one. Mirrors
   `date-time-picker`'s §4.3 precedent exactly.

3. **The move-menu button-identity fix.** Every other framework
   catalog's kanban-board port (React, Vue, Angular, Blazor, Web
   Components) independently found the same latent bug in the Svelte
   canonical: its move-menu binds a _single shared_ button reference
   across every card, so closing a menu refocuses whichever card's
   button happened to render last — not the card whose menu actually
   closed. It is invisible to the Svelte test suite because that suite
   only asserts a CSS class on `document.activeElement`, never DOM
   identity. This port keeps a `Map<cardId, HTMLButtonElement>`
   (`#moveButtonEls`) instead of a scalar field, making the bug
   structurally impossible, and `kanban-board.test.ts` includes a
   dedicated regression test that opens and closes two different
   cards' menus in sequence and asserts DOM-node identity (`toBe`, not
   a class-name substring) — confirmed load-bearing by temporarily
   reintroducing a shared-reference field and observing both that test
   and the pre-existing §8.8 test fail.

4. **§8.12 "extra attributes spread onto the root" is re-scoped.** The
   Svelte version spreads unrecognised props onto a `<div>` it
   synthesizes at render time — necessary because Svelte creates that
   element. A custom element's own tag _is_ the element the consumer
   authored; any attribute they set on `<kanban-board>` is already
   present in the DOM with no forwarding step required, so this port's
   §8.12 test asserts that directly rather than adding a generic
   attribute-forwarding mechanism with no established precedent
   elsewhere in this catalog (`theme-picker`/`date-time-picker` only
   forward `class` to their own inner root, nothing else).

5. **`movecard` event.** Not present in the Svelte canonical (Svelte
   uses only the `onMove` prop). Added to match this catalog's
   established convention that every property-only callback pairs with
   a bubbling, composed `CustomEvent` (`theme-picker`'s `themechange`,
   `date-time-picker`'s `datetimechange`).

## 11. Tracking

- Package directory: `lily-design-system-html-kanban-board/` (top-level subproject; until 2026-10-10 inside `lily-design-system-html-helpers/`)
- Spec version: 0.1.0
- Created: 2026-09-22
- License: MIT or Apache-2.0 or OGL-UK-3.0 or CC-BY-SA-4.0 or GPL-2.0 or GPL-3.0 or BSD-3-Clause or CECILL-B (or
  contact for other terms)
- Contact: Joel Parker Henderson &lt;joel@joelparkerhenderson.com&gt;

---

Lily™ and Lily Design System™ are trademarks.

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

## 12. Typed fields, inline editing, export, hot-path caching (0.6.0, 2026-10-16)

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
