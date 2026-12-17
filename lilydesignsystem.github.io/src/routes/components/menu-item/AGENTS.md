# MenuItem

## Metadata

- Component: menu-item
- PascalCase: MenuItem
- Description: one item in a menu
- Purpose: Runs one action in a menu.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .menu-item
- Interactive: yes

## Composition

- Pattern: Menu/MenuItem
- Parent: menu

## Key Behaviors

- Renders as `<div role="menuitem" tabindex="-1">` for menu items
- `tabindex="-1"` supports roving focus managed by the parent menu
- Should be placed inside a `role="menu"` or `role="menubar"` container
- Focus management (ArrowUp/ArrowDown) is handled by the parent menu component
- All content provided through children slot; no hardcoded strings

## ARIA

- `role="menuitem"` identifies this as a menu item
- `tabindex="-1"` for roving focus management
- Supports `aria-disabled` for disabled state
- Supports `aria-haspopup` for submenu triggers
- Supports `aria-expanded` for items with open/closed submenus

## Keyboard

- Focus is managed by the parent menu using ArrowUp/ArrowDown
- Enter or Space activates the menu item (handled by consumer event listeners)
- Home/End move focus to the first/last item (handled by the parent menu)

## Props

- `children`: slot -- menu item content
- `...restProps`: Any additional HTML attributes spread onto the `<div>`

## Native platform

- Decision: hand-rolled because role="menuitem" has no native element
- Uses: none (div role="menuitem" tabindex="-1")
- Could use: none
- Notes: Child of menu; a submenu would use popover="auto" like dropdown-menu.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <div> element with class="menu-item"
- [ ] Has role="menuitem"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .menu-item in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/menu-item.html
- WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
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
