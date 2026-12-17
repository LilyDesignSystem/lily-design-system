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
- Opening focus (tasks.md P85-T8, the APG menu button): Enter, Space and ArrowDown on the trigger open the menu on its checked item (`aria-checked="true"`) or else its first; ArrowUp opens it on its last; a pointer opening (a click whose `detail` is 1 or more) focuses the menu itself, which has `tabindex="-1"` and is not a tab stop, so no item shows a focus ring and the arrow keys then move to an item. Items are `menuitem`, `menuitemcheckbox` and `menuitemradio`
- Positioning hooks: the trigger is `.dropdown-menu-trigger` and the menu `.dropdown-menu-popup` (the names Alpine already used), so consumer CSS can anchor one to the other: `.dropdown-menu { anchor-scope: --menu } .dropdown-menu-trigger { anchor-name: --menu } .dropdown-menu-popup { position-anchor: --menu; position-area: block-end span-inline-end }`. Nunjucks renders the menu only; the consumer's trigger takes the class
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

- Enter or Space (on button): toggles the menu open/closed, opening on the checked item or the first (tasks.md P85-T8)
- ArrowDown (on button): opens the menu on the checked item or the first; ArrowUp (on button): opens it on the last
- A pointer opening focuses the menu itself; ArrowDown then moves to the first item, ArrowUp to the last
- ArrowDown: moves focus to the next menu item, wraps from last to first
- ArrowUp: moves focus to the previous menu item, wraps from first to last
- Home: moves focus to the first menu item
- End: moves focus to the last menu item
- Escape: closes the menu
- Tab and Shift+Tab: close the menu, and focus goes on from the button, to the control after it or before it (APG menu button; tasks.md P87-T16)
- A printable character: moves to the next item whose name starts with it, cycling (APG type-ahead)
- The arrows, Home, End, type-ahead and opening skip an item that is `aria-disabled="true"`, disabled, hidden or inert, or in a nested submenu; Enter and Space never click a disabled item. With every item unavailable, opening focuses the menu itself and Escape still closes it (the Roadmaps audit, 2026-12-16; tasks.md P85-T17)
- Enter or Space on an item: activates it and closes the menu, and a click on an item closes it too; focus returns to what opened it (APG menu button; tasks.md P75-T2a; every catalog)
- Focus on close (tasks.md P75-T2): Escape, a close control or a choice, and script return focus to the trigger (the component focuses it itself when focus is in the menu, in every catalog since tasks.md P96-T35, and leaves focus an item's action moved elsewhere: in WebKit, which never focuses a clicked button, a pointer opening then Escape left focus on the closed menu; tasks.md P96-T26); a press elsewhere leaves it where the person pressed (on `<body>` after plain text, and in WebKit after a control). The table is in `components/popover/spec/index.md`.

## Props

- `label`: string (required) -- accessible name for the menu button, also displayed as button text
- `subjectLabel`: string (optional) -- whose record or what the menu acts on, in the consumer's words ("Ada Lovelace, blood pressure 3 Nov"). Rendered as a non-interactive first part, `<div class="dropdown-menu-subject" role="none">`, which names the menu through `aria-labelledby` in place of `label` (spec/lessons/zoblocks; the consequence tiers are in docs/patterns/healthcare)
- `open`: boolean (default: false) -- whether the menu is visible; bindable
- `trigger`: snippet (optional) -- the trigger button's content in place of `label`'s text: an icon, a visually hidden label, or an endonym with its own `lang`; `label` still names the button (a node in React and Solid, the `trigger` slot in Vue, an element marked `trigger` in Angular, a child with `slot="trigger"` in Web Components, `Trigger` in Blazor; the button's own content in HTML, Alpine and Nunjucks; tasks.md P85-T8)
- `initialFocus`: "checked" | "first" (default "checked") -- where Enter, Space or ArrowDown opens the menu: the checked item or else the first, or always the first, for actions followed by a group of choices (tasks.md P85-T8)
- `triggerAttributes`: object (optional) -- more attributes for `.dropdown-menu-trigger` (`disabled`, `data-*`, a class, a style with `anchor-name`); its class joins the hook, its `onclick` and `onkeydown` run after the component's, and the ARIA and popover attributes stay the component's
- `popupAttributes`: object (optional) -- more attributes for `.dropdown-menu-popup` (a style with `position-anchor`); its class joins the hook
- Anchoring: a keyboard opening passes the trigger to `showPopover({ source })`, so the trigger is the popup's implicit anchor however it opens, and `position-area` places it under the button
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

- Placement is the theme's CSS anchor positioning. Near a viewport edge it flips above or beside the trigger and follows it
  through a scrolled container and a resize; without anchor positioning the themes leave the popup where the browser's
  popover style puts it, whole inside the viewport, so every item is still reachable, but not beside the trigger
  (`browser-tests/popup-placement-edge.browser.ts`, Chromium, Firefox and WebKit, light and both DHCW themes; tasks.md
  P96-T26).

## References

- Documentation: index.md
- CSS class: .dropdown-menu in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/dropdown-menu.html
- WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
- WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
- WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem

## Styles

- Navigation hooks (tasks.md P96-T24): every reference theme styles a menu's items, group heading, separator, icon and
  selected mark from the roles and states the components and their items already render, with no class of their own:
  `[role="menuitem"]`, `[role="menuitemcheckbox"]` and `[role="menuitemradio"]` inside `[role="menu"]`;
  `.menu-group-heading`; `[role="separator"]` or `<hr>`; an `<svg>`, `<img>` or `aria-hidden` element that is an item's
  direct child; and a tick drawn by `::before` on `aria-checked="true"`, in a column every checkable item keeps (set
  `--lily-menu-mark-display: none` on an item that draws its own mark). States: focus, hover, `aria-expanded="true"` (with
  a chevron that mirrors in right-to-left), `aria-disabled="true"` (muted, full opacity) and `aria-current` (bold). Long
  labels wrap inside their item. Tested in Svelte's `browser-tests/navigation-hooks-themed.browser.ts`.
