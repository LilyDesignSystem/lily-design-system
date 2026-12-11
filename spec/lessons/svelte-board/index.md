# Lessons from svelte-board (planned work)

## Summary

A review on 2026-12-11 of [svelte-board](https://github.com/klementine-net/svelte-board) (`@klementine/svelte-board`
0.3.1, MIT, commit `0bcccc4`). It is a kanban board for Svelte 5, by the author of svelte-sheet and svelte-draw (see
[lessons/svelte-sheet](../svelte-sheet/index.md)), built on svelte-draw's record store. Columns fold into a pill with a
count. A card is moved by mouse, by finger or by keys to any place in any column, and every move can be undone. It is a
week old and says its API will change without notice.

Its design is one interaction whatever moves the card: `pickUp`, then `carryTo` (a pointer) or `step` (an arrow key),
then `drop` or `cancel`. Nothing is written before the drop, and the app's rules are asked at the drop. Because of
that, its tests move cards with no browser. The keys pick a card up with Space or Enter, choose its place with the
arrows and put it down. A polite live region says each step as "2 of 4". Touch lifts a card after a still press of 350
ms, and moving sooner scrolls instead.

Lily's `kanban-board` helper is far ahead of it. Lily has:

- a "Move to…" menu, and Alt+Arrow reordering within a column;
- drop positions, and refusal with "can't drop here" cues;
- WIP limits, both warning and strict;
- swimlanes, collapsible columns and lanes, and multi-select;
- undo, virtualization, typed fields, search and export;
- an APG grid keyboard model, in ten frameworks.

svelte-board has only one kind of card (a task with a tick) and has not been tried with a screen reader, in Firefox, in
Safari or on a phone. The lessons are four gaps it points at: touch, the position in a cross-column announcement, focus
and drops around a collapsed column, and scrolling while dragging. There is also one note for the docs. Nothing here is
built yet. The tasks are in [tasks.md](../../../tasks.md#phase-81--lessons-from-svelte-board-2026-12-11).

## Scope

### In scope

- svelte-board's README and `FEATURES.md` as served on 2026-12-11, compared with Lily's `kanban-board` helper, with
  Svelte as the reference and its spec at
  [lily-design-system-svelte-kanban-board/spec](../../../lily-design-system-svelte-kanban-board/spec/index.md).

### Explicitly out of scope

- svelte-board's source and tests (not read) and its demo (not run).
- Presence: other people's cards ringed in their colour. It is an app's, over its own connection.
- Motion: the flying copy and the folding animation. Lily ships no motion.

## What Lily declines, and why

- **Arrow keys that carry a card.** Lily chose a "Move to…" menu plus Alt+Arrow within a column, after the research
  recorded in [spec/helpers](../../helpers/index.md). A mode the person must discover (pick up, then the arrows mean
  something else) is the same trade-off declined in [lessons/svelte-sortable-list](../svelte-sortable-list/index.md).
- **English default words and a shipped stylesheet.** The board's words live in its Svelte layer, and its look in
  `board.css`. Lily ships neither ([internationalization.md](../../../AGENTS/internationalization.md),
  [theme.md](../../../AGENTS/theme.md)).
- **A dependency on a canvas library's store.** Lily's helpers are controlled components. The consumer owns `cards`, and
  the board reports moves through `onMove` and `onReorder`.

## What agrees

- Refusal at the drop: svelte-board's `allow` and `canMove`; Lily's `canMove`, `allowedColumns`, strict WIP and
  `labels.moveBlocked`.
- Focus that follows the card to where it lands.
- A control inside a card takes its own press and does not start a drag.
- "Not checked: a screen reader, Safari, a real phone". Lily's matrix is honest about the same gaps.

## The five items

### 1. Moving a card by touch (high)

Lily's pointer path is native HTML5 drag and drop (`draggable`), which touch browsers support unevenly. The way that
always works is the move menu, but its button renders only when `labels.moveButton` is given. A board with no move
button, used on a phone, may have no way to move a card at all.

- **Deliverable:** a Playwright test in the SvelteKit example app with touch emulation (Chromium mobile and WebKit) that
  moves a card. Where native drag fails, either add a pointer-events drag with a long press, as svelte-board does
  (moving sooner scrolls), or make the docs and a dev warning require `moveButton` whenever the board is not read-only.
  Record the decision in the kanban-board spec.
- **Check:** the touch test passes in both engines, or the warning fires in a test.

### 2. Where a moved card landed, in words (medium)

`reorderAnnouncement(card, position, total)` says the place. `moveAnnouncement(card, column)` does not, though a drop
across columns now carries `toIndex`. svelte-board says "2 of 4" for every step.

- **Deliverable:** `moveAnnouncement` gets optional `position` and `total` arguments, the same numbers
  `reorderAnnouncement` gets, in every port. Existing two-argument labels keep working.
- **Check:** a test per port reads the position from the status after a drop on a card in another column.

### 3. Focus and drops around a collapsed column (medium)

svelte-board moves focus to the folded pill when a column folds, and back to the fold button when it opens. A card
dropped on a pill lands at the column's end. In Lily, a collapsed column's cells are empty. The spec does not say where
focus goes when the column holding the focused card collapses (its cell leaves the DOM), or whether a collapsed column
is a drop target.

- **Deliverable:** decide and specify both. Focus goes to the column's toggle, never to `<body>`. A collapsed column
  either takes a drop at its end, or is `data-drop-blocked` with a reason.
- **Check:** a test per port collapses the focused card's column by keyboard and asserts focus on the toggle.

### 4. Scrolling while dragging (low)

svelte-board scrolls the board and a column near their edges under the pointer, and brings the landing place into view
for the keys. Native drag and drop scrolls the page, but not always an `overflow` container. Lily's virtualized board
puts cards in a `.kanban-board-scroll` area.

- **Deliverable:** a Playwright test that drags a card to a column that is out of view inside the scroll area. Where it
  cannot be reached, add edge scrolling during a drag.
- **Check:** the test passes in Chromium and WebKit.

### 5. Order that survives two people (low, docs)

svelte-board stores order as a key that sorts as text, so a move writes one record and two people can reorder at once.
Lily reports `onReorder(cardId, toIndex)`, and the consumer stores the order.

- **Deliverable:** a note in the kanban-board docs: store a fractional key (between the neighbours), not an integer
  index, when more than one person edits a board.
- **Check:** the docs line in every port's README.

---

Lily™ and Lily Design System™ are trademarks.
