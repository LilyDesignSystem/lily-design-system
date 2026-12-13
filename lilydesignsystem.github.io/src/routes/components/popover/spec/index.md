# Popover — Specification

Single source of truth for spec-driven development of the Popover component. Consolidates the prior `plan.md` and `tasks.md`.

## Goal

Implement the Popover component: a floating content box anchored to a trigger element.

## HTML Tag and CSS Class

- HTML tag: <div>
- CSS class: .popover

## Approach

1. Use semantic <div> element with class="popover"
2. Add ARIA attributes for accessibility
3. Implement keyboard navigation
4. Add vanilla JavaScript for interactive behavior
5. Implement in HTML headless (plain HTML + vanilla JS)
6. Implement in Svelte headless (Svelte 5 + runes)
7. Implement in React, Vue, Blazor headless
8. Create tests for each implementation

## Acceptance Criteria

- [ ] Renders <div> with class="popover"
- [ ] `role="dialog"` -- identifies the popover as a dialog overlay for assistive technology
- [ ] `aria-label="..."` -- provides the accessible name for the dialog
- [ ] Keyboard: Escape: Consumer should implement closing the popover by setting `open` to false
- [ ] Keyboard: Tab: Should trap focus within the popover when open (consumer responsibility)
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless
- [ ] Tests pass in all implementations

## Implementation Status

### Done

- [x] Create component directory with index.md and README.md symlink
- [x] Document props, usage, keyboard interactions, and ARIA in index.md
- [x] Add CSS class .popover to css-style-sheet-template.css

### In Progress

- [ ] Implement HTML headless component (popover.html)
- [ ] Implement HTML headless test (popover.test.js)

### Backlog

- [ ] Implement Svelte headless component
- [ ] Implement React headless component
- [ ] Implement Vue headless component
- [ ] Implement Blazor headless component
- [ ] Add comprehensive keyboard interaction tests
- [ ] Add screen reader announcement tests
- [ ] Add integration tests with parent/child components
- [ ] Cross-check against css-style-sheet-template.css

## Where focus goes when it closes (decided 2026-12-13, tasks.md P75-T2)

Measured in Chromium, Firefox and WebKit, on the native `popover="auto"` and `<dialog>` and on Lily's `popover`,
`dropdown-menu`, `context-menu` and `dialog` (`e2e/overlay-focus.spec.ts` and `/overlay-focus` in the SvelteKit app).

| How it closes                      | A popup (`popover`, `dropdown-menu`, `context-menu`)                                          | A modal `dialog`               |
| ---------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------ |
| Escape                             | Closed; focus on the trigger                                                                  | Closed; focus on the trigger   |
| Its own close control, or a choice | Closed; focus on the trigger                                                                  | Closed; focus on the trigger   |
| Script (`open` set to false)       | Closed; focus on the trigger                                                                  | Closed; focus on the trigger   |
| A press on another control         | Closed; focus on that control (WebKit: on `<body>`, as macOS does not focus a pressed button) | Stays open; focus stays inside |
| A press on plain text              | Closed; focus on `<body>`, and Tab continues from the press (Chromium, Firefox)               | Stays open; focus stays inside |

Lily moves no focus of its own: the browser returns it to the trigger on every keyboard or script close, and after a
pointer press sending it back to the trigger would scroll the page away from where the person pressed.
