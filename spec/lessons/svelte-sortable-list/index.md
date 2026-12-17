# Lessons from svelte-sortable-list (planned work)

## Summary

A review on 2026-12-10 of [svelte-sortable-list](https://github.com/rodrigodagostino/svelte-sortable-list)
(`@rodrigodagostino/svelte-sortable-list` 3.0.0, MIT, commit `126fd81`), a Svelte 5 library for lists reordered by
mouse, touch and keyboard. It is a drag-and-drop list made accessible: the list is a `listbox`, `Space` lifts the
focused item, the arrows move it, `Space` drops it, `Escape` puts it back, and an `assertive` live region says each step.
Lily's [`sortable-list`](../../../components/sortable-list/index.md), added 2026-12-09 and not yet checked with a
screen reader, takes the other road: a native `<ol>` and a "Move up" and a "Move down" button on each item, no dragging
(WCAG 2.5.7). Lily keeps its road. The lessons are what this library learned the hard way about focus, wording,
long lists and testing. Nothing here is built yet.

## Scope

### In scope

The six items below, in priority order, each with a check.

### Out of scope

- **Moves between lists and nested lists.** The `crossList()` module and nested lists are a board, which is Lily's
  `kanban-board` helper, not `sortable-list`.
- **Auto-scroll, drop indicators, transitions.** They serve a pointer drag, which Lily's component does not do.

## What Lily declines, and why

- **`role="listbox"` with `aria-selected` following focus.** The library marks the focused item `aria-selected`,
  which tells a screen reader it is chosen, and uses both a roving `tabindex` and `aria-activedescendant`. A list to
  reorder is not a choice; Lily's native `<ol>` gives the position ("3 of 5") for free.
- **A mode the person has to discover.** "Press Space to lift" lives in a default `aria-description`, an ARIA 1.3
  attribute that not every screen reader reads, in English. Lily's buttons say what they do in their names.
- **Built-in English announcements** ("You have lifted an item at position 2"). They can be replaced, but they are there
  by default; Lily ships no default text ([internationalization.md](../../../AGENTS/internationalization.md)).
- **An `assertive` live region per list.** A move is not urgent; Lily's rule is `polite` by default.
- **Drag as the main way.** Lily keeps buttons as the way that always works; dragging is an addition (item 5).

## The six items

### 1. Focus stays on the button after a move, in a real browser (high)

Lily promises that focus stays on the button just pressed, so pressing again keeps moving the item. The server-rendered
catalogs keep it by moving the **neighbour** `<li>`, never the focused one (`shared/sortable-list.ts`). In React, Vue,
Svelte, Solid, Angular and Blazor the consumer reorders its own array and the framework's keyed update decides which node
moves; when it moves the focused `<li>`, browsers drop focus to `<body>`. The library meets the same risk and ships
`restoreFocus`: when focus is lost after a move, it focuses the same element, or the moved item once it is reconnected.

- **Deliverable:** a Playwright test in each example app: press "Move down" three times and "Move up" once with the
  keyboard, and assert focus is on the same item's button after each press. Where a framework loses focus, the item
  restores it after its next render, as the library does.
- **Check:** the spec in all ten example apps, proved to fail with the restore removed.

### 2. The words to announce a move (high)

Lily's item leaves the announcement to the consumer, with `status`. Because focus stays on the button, a screen reader
does not re-read the item's new place, so the status message is the only signal. The library's wording is a good model:
the position it came from and the one it went to, "back to its starting position" when it returns, and the list's own
name.

- **Deliverable:** a `positionTemplate`-style example in the component docs and every example app's demo, paired with
  `status` (`polite`); the strings, such as "Milk moved to position 2 of 5", added to the label packs' `sortable` section
  as unreviewed drafts, never built in.
- **Check:** the example-app spec reads the status text after a move.

### 3. Move to the top and the bottom (medium)

"One place at a time" is a known limitation of Lily's item: moving the tenth item to the top takes nine presses. The
library's `Home` and `End` move an item to the first and the last place.

Update 2026-12-13 (tasks.md P77-T3): the item now takes optional `moveFirstLabel` and `moveLastLabel`, which add move to the top and move to the bottom buttons in every catalog, `aria-disabled` at the ends, with focus kept on the pressed button.

- **Deliverable:** optional `moveFirstLabel` and `moveLastLabel` props that add "Move to top" and "Move to bottom"
  buttons, aria-disabled at the ends like the others, in every catalog. Not keyboard shortcuts on the existing buttons,
  which nobody can discover.
- **Check:** tests in every catalog; focus stays on the pressed button.

### 4. Controls inside an item (medium)

The library has a demo and a test for buttons, inputs and links inside an item, so that its own keys do not take
`Space` or the arrows from them. Lily's item holds consumer content beside its buttons, for example a quantity field or a
"Remove" button.

- **Deliverable:** a demo with a text field and a "Remove" button in each item; say where focus goes after a remove (the
  next item's same button, or the previous one at the end) in the component's `AGENTS.md`.
- **Check:** an example-app test types in the field and removes an item from the keyboard.

### 5. A dragging recipe on top of the buttons (low)

Lily allows a consumer to add pointer dragging "as long as the buttons stay". The library's limitations list is what such
a recipe must say: an ancestor with `transform`, `filter`, `opacity` or `isolation` traps the dragged copy under other
content; a long press on touch opens the context menu unless it is suppressed, and then a tap on plain content fires no
`click`; auto-scroll needs the real scrolling ancestor.

- **Deliverable:** `recipes/sortable-list/drag.html` that drags with Pointer Events, keeps the buttons and the status,
  and lists these limits. **Check:** `bin/check-recipes`.

### 6. A screen-reader pass (needs people)

Both items are marked "not yet exercised with a screen reader". Test the list with VoiceOver on macOS and iOS and NVDA on
Windows: the position read on each item, the button names, the aria-disabled ends, and the status after a move. Record
the results in the component's `AGENTS.md` and lift the "experimental" status only after they pass.

## Smaller notes

- The library runs one Playwright spec per demo (horizontal, wrapping, a group of lists, interactive content, a list in a
  `<dialog>`); Lily's example apps should have a `sortable-list` spec, not only the axe sweep.
- A horizontal list in Lily needs only different labels ("Move left", "Move right"); the class names `-up` and `-down`
  stay, which the docs should say.
- The code is MIT. Copy nothing without its notice; these items are ideas, written fresh.

## Limits of the review

The repository was read at `126fd81` (2026-12-08): the README, the root and item components, the accessibility utilities
and the list of end-to-end specs. The demos were not run.

## Upstream refresh, 2026-12-17

Read 2026-12-17: the [releases page](https://github.com/rodrigodagostino/svelte-sortable-list/releases) shows v3.0.0 (8 December) as the newest, before this review; no later change.
