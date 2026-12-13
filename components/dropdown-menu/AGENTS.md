# DropdownMenu

## Metadata

- Component: dropdown-menu
- PascalCase: DropdownMenu
- Description: a menu that opens below a trigger button
- Purpose: Offers actions for one object from a trigger button, opening below it and closing when one is chosen or the user presses Escape.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .dropdown-menu
- Interactive: yes

## Key Behaviors

- Renders a wrapper `<div>` containing a `<button>` trigger and an always-rendered menu `<div popover="auto">`; the trigger names it with `command="toggle-popover"` `commandfor` (and `popovertarget`), so the browser opens and closes it, closes it on Escape and on a click outside, and puts it in the top layer; the `toggle` event writes `open` back. Where the Popover API is missing the click toggles `open` and the menu falls back to `hidden` (P18-T11)
- Supports two-way binding on the `open` prop with the parent
- Uses reactive state to track the `menuRef` DOM reference for querying menu items
- Uses `$effect()` to auto-focus the first `[role="menuitem"]` element when the menu opens
- Menu items are discovered dynamically via `querySelectorAll("[role='menuitem']")`
- ArrowDown/ArrowUp navigation wraps around from last to first and first to last
- Home and End keys jump to first and last menu items respectively
- Escape key closes the menu
- The trigger button displays the `label` text and uses it as `aria-label`
- Spreads `restProps` onto the outer wrapper `<div>`

## ARIA

- `aria-haspopup="true"` -- on the trigger button, indicates it opens a menu
- `aria-expanded="{open}"` -- on the trigger button, communicates whether the menu is currently shown
- `aria-label="{label}"` -- on both the trigger button and the menu, provides an accessible name
- `role="menu"` -- on the menu container, identifies it as a menu widget
- `role="menuitem"` -- expected on each child item provided by the consumer

## Keyboard

- Enter or Space (on button): toggles the menu open/closed
- ArrowDown: moves focus to the next menu item, wraps from last to first
- ArrowUp: moves focus to the previous menu item, wraps from first to last
- Home: moves focus to the first menu item
- End: moves focus to the last menu item
- Escape: closes the menu
- Enter or Space on an item: activates it and closes the menu, and a click on an item closes it too; focus returns to what opened it (APG menu button; tasks.md P75-T2a; Svelte, React, Vue, Solid, Angular, Web Components and Blazor so far)
- Focus on close (tasks.md P75-T2): Escape, a close control or a choice, and script return focus to the trigger; a press elsewhere leaves it where the person pressed (on `<body>` after plain text, and in WebKit after a control). The table is in `components/popover/spec/index.md`.

## Props

- `label`: string (required) -- accessible name for the menu button, also displayed as button text
- `subjectLabel`: string (optional) -- whose record or what the menu acts on, in the consumer's words ("Ada Lovelace, blood pressure 3 Nov"). Rendered as a non-interactive first part, `<div class="dropdown-menu-subject" role="none">`, which names the menu through `aria-labelledby` in place of `label` (spec/lessons/zoblocks; the consequence tiers are in docs/patterns/healthcare)
- `open`: boolean (default: false) -- whether the menu is visible; bindable
- `children`: slot (required) -- menu items, each should have `role="menuitem"` and `tabindex="-1"`
- Wrapping (fixed): the arrow keys wrap from either end to the other.
- Closing (fixed): Escape and a click outside close it (`popover="auto"`).

## Native platform

- Decision: native
- Uses: popover="auto" menu toggled by command="toggle-popover" commandfor (and popovertarget) on its trigger; bindable open synced from the toggle event; APG arrow-key focus hand-rolled
- Could use: CSS anchor positioning
- Notes: Open, Escape, light dismiss and top layer with no script (verified with JavaScript disabled in Chromium and WebKit for HTML and Nunjucks); Arrow/Home/End focus over menuitems has no native equivalent and stays. Fallback where showPopover is missing: hidden and a click toggle. Blazor was a bare stub, ported from Svelte (P18-T11, 2026-10-30).
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <div> element with class="dropdown-menu"
- [ ] Has aria-label attribute
- [ ] Has role="menu"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .dropdown-menu in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/dropdown-menu.html
- WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
- WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
- WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem
