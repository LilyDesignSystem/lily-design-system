# Lily Design System™ — Alpine.js KanbanBoard — Specification

Living specification. Project-wide rules: [root spec](../../spec/index.md). The contract is the Svelte reference
([spec](../../lily-design-system-svelte-kanban-board/spec/index.md)); where they differ, Svelte wins.

## 1. Scope

### Built (0.1.0)

- `columns` (`wipLimit`), `cards`, `cardLabel`, labels `cardCount`, `overLimit`, `moveButton`, `moveMenu`, `moveAnnouncement`,
  `moveBlocked`, `grid`, `caption`.
- A `role="grid"` table with a rectangular grid of cells, a roving tabindex, and the shared APG grid keys (`grid-navigation`) with
  right-to-left (`direction`) and type-ahead (`typeahead`).
- Moves by drag and drop, the keyboard move menu (`aria-haspopup`, `aria-expanded`, `aria-activedescendant`) and Alt+Arrow;
  `canMove` and `strictWip` refuse a move and announce it; the cursor follows the moved card.
- `data-drop-target` / `data-drop-blocked` while dragging; `data-over-limit` on a column over its limit.

### Not built yet

Typed card fields and inline editing, column reorder (Alt+Shift+Arrow), card selection, search, undo, export, `onMove` rejection
(server-side refusal), touch drag, card order within a column (a moved card joins the end).

## 2. Rules

- No CSS, no text, no icons; every string is a `labels.*` value.
- Shared pure modules are copies of `shared/`; edit `shared/`.

## 3. Acceptance criteria

- [x] `pnpm test` passes (rendering, menu, Alt+Arrow, rules, drag and drop, keyboard).
- [x] `pnpm build` emits `dist/` with types.
- [x] Tests were checked by breaking the code (WIP strictness, same-column move, drop-target cue, right-to-left, Escape).
- [ ] The not-built list above.

## Moving a card by touch (P81-T1, 2026-12-13)

Decision (shared with the Svelte package, its spec §16): **the Move button is the touch path, so a board that can move
cards must name it** with `labels.moveButton`. Native HTML5 drag and drop does not start from a touch in most phone
browsers, and a phone has no keyboard for Enter or Space on a card's cell, so without the button a touch-screen user
cannot move a card at all (WCAG 2.5.7). A long-press pointer drag was not built. This package has no development-warning
channel, so the rule is documented here and in the usage docs rather than warned at run time.

## Scrolling while dragging (P81-T4, 2026-12-13)

Chromium scrolls a container when a dragged card is held near its edge; WebKit and Firefox do not, so on a narrow window
a card could not be dragged to a column out of view. While a card is dragged, the cell's `dragOver` handler calls `edgeScroll`. The scrolling is the shared `drag-edge-scroll.ts`: the nearest
container that can scroll on each axis (the board, its scroll area, a consumer's wrapper, or the page) moves by a step
that grows as the pointer nears its edge, within a band of at most 48 CSS pixels or a quarter of the container. Deltas are
physical, so right-to-left needs nothing extra. Same behaviour as the Svelte package (its spec §17), which is checked in
Chromium, WebKit and Firefox by the SvelteKit app's `e2e/task-board-drag.spec.ts`.

## Related topics

[helpers](../../spec/helpers/index.md), [Alpine headless](../../lily-design-system-alpine-headless/spec/index.md).

Lily™ and Lily Design System™ are trademarks.
