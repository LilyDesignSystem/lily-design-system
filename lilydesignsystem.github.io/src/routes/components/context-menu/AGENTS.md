# ContextMenu

## Metadata

- Component: context-menu
- PascalCase: ContextMenu
- Description: a menu that appears on right-click or long-press
- Purpose: Offers the actions that apply to the thing under the pointer, opened by right-click or long press. Always give a visible way to reach the same actions.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .context-menu
- Interactive: yes

## Composition

- Pattern: Menu/MenuItem
- Children: context-menu-item

## Key Behaviors

- Renders an always-present `<div popover="auto">` with `role="menu"` and `aria-label`; `open` shows it with `showPopover()` in the top layer (there is no declarative trigger), the browser closes it on Escape and on a click outside, and the `toggle` event writes `open` back; `hidden` where the Popover API is missing (P18-T11)
- Supports two-way binding on the `open` prop
- reactive state tracks the menu element reference for focus management
- `$effect()` focuses the first `[role="menuitem"]` when the menu opens
- Keyboard handler navigates items with ArrowDown/ArrowUp (wrapping), Home/End, and Escape to close
- Spreads `restProps` onto the menu container

## ARIA

- `role="menu"` -- identifies the container as a menu widget
- `aria-label` -- provides an accessible name for the menu

## Keyboard

- ArrowDown: Move focus to the next menu item (wraps to first)
- ArrowUp: Move focus to the previous menu item (wraps to last)
- Home: Move focus to the first menu item
- End: Move focus to the last menu item
- Escape: Close the menu
- Tab and Shift+Tab: close the menu, and focus goes on from what opened it (APG menu button; tasks.md P87-T16)
- A printable character: moves to the next item whose name starts with it, cycling (APG type-ahead)
- A disabled, hidden or inert item is skipped, and Enter and Space never run its action
- Enter or Space on an item: activates it and closes the menu, and a click on an item closes it too; focus returns to what opened it (APG menu button; tasks.md P75-T2a; every catalog)
- Focus on close (tasks.md P75-T2): Escape, a close control or a choice, and script return focus to the trigger; a press elsewhere leaves it where the person pressed (on `<body>` after plain text, and in WebKit after a control). The table is in `components/popover/spec/index.md`.

## Props

- `label`: string (required) -- accessible name for the context menu via `aria-label`
- `subjectLabel`: string (optional) -- whose record or what the menu acts on, in the consumer's words ("Ada Lovelace, blood pressure 3 Nov"). Rendered as a non-interactive first part, `<div class="context-menu-subject" role="none">`, which names the menu through `aria-labelledby` in place of `label` (spec/lessons/zoblocks; the consequence tiers are in docs/patterns/healthcare)
- `open`: boolean (default: false) -- whether the menu is visible; bindable for two-way control
- `children`: slot (required) -- menu item content (should include `role="menuitem"` elements)
- Wrapping (fixed): the arrow keys wrap from either end to the other.
- Closing (fixed): Escape and a click outside close it (`popover="auto"`).

## Native platform

- Decision: native
- Uses: popover="auto" on an always-rendered div role="menu", shown with showPopover() from open; bindable open synced from the toggle event; APG arrow-key focus hand-rolled
- Could use: CSS anchor positioning (positioning at the pointer stays consumer CSS)
- Notes: No declarative trigger (right-click or long-press), so open calls showPopover(); top layer, Escape and light dismiss from the browser. Blazor was a bare stub, ported from Svelte with the focus code in Popover.razor.js (P18-T11, 2026-10-30).
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Opening on a right-click

macOS fires `contextmenu` on the mouse button's press, not its release. A menu shown then was closed again by the same
click's `pointerup`, the Popover API's light dismiss, so it flashed and vanished (seen in Firefox and WebKit in Vitest
browser mode, tasks.md P75-T1). While the menu is open, a `pointerup` with no `pointerdown` before it is that
release, and the close it causes is undone; any other press or key ends the watch, and a closed menu keeps no
listeners. The watch is `shared/context-menu-release.ts`, in every catalog: Svelte (browser-tested in Chromium, Firefox and WebKit, `browser-tests/more-overlays.browser.ts`), React, Vue, Solid, Angular, Web Components, Alpine (`lily-alpine.js`), the HTML snippet's script and Blazor's `Popover.razor.js` (`contextMenu` option), each with a test that fails without it. Nunjucks, where the consumer's script shows the menu, ships it as `context-menu-release.js` beside the macro, whose comment says how to call it.

## Acceptance Criteria

- [ ] Renders <div> element with class="context-menu"
- [ ] Has aria-label attribute
- [ ] Has role="menu"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .context-menu in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/context-menu.html
- WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/

## Styles

- Navigation hooks (tasks.md P96-T24): every reference theme styles a menu's items, group heading, separator, icon and
  selected mark from the roles and states the components and their items already render, with no class of their own:
  `[role="menuitem"]`, `[role="menuitemcheckbox"]` and `[role="menuitemradio"]` inside `[role="menu"]`;
  `.menu-group-heading`; `[role="separator"]` or `<hr>`; an `<svg>`, `<img>` or `aria-hidden` element that is an item's
  direct child; and a tick drawn by `::before` on `aria-checked="true"`, in a column every checkable item keeps (set
  `--lily-menu-mark-display: none` on an item that draws its own mark). States: focus, hover, `aria-expanded="true"` (with
  a chevron that mirrors in right-to-left), `aria-disabled="true"` (muted, full opacity) and `aria-current` (bold). Long
  labels wrap inside their item. Tested in Svelte's `browser-tests/navigation-hooks-themed.browser.ts`.
