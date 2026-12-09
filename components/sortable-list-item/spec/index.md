# SortableListItem — spec

Added 2026-12-09 at the maintainer's request, from the catalog gap review: kanban-board and transfer-list reorder, but there was no general list for it.

## Decisions

- **Buttons, not drag and drop.** Move up and move down are native buttons, so reordering works by keyboard, switch and voice, and meets WCAG 2.5.7 without a pointer.
- **Names say which item moves** ("Move Milk up"), supplied by the consumer.
- **The ends are `aria-disabled`**, so the button just pressed keeps focus.
- **The framework catalogs own no order.** The item reports; the consumer reorders its array, as it owns the data. The server-rendered catalogs (HTML, Nunjucks, Alpine) and Web Components move the `<li>` themselves through `shared/sortable-list.ts` and dispatch `move`.
- **No built-in announcement**: the words are the consumer's, through `status`.
