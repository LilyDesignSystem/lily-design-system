# Menu

## Metadata

- Component: menu
- PascalCase: Menu
- Description: a list of actions or options triggered by a button
- Purpose: Offers a short list of actions or choices that the user opens from a button and picks one of, with arrow keys moving through them.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .menu
- Interactive: yes

## Composition

- Pattern: Menu/MenuItem
- Children: menu-item

## Key Behaviors

- Renders a `<div>` with `role="menu"` and an accessible label.
- Uses reactive state to track the `menuRef` element reference for querying child items.
- Keyboard navigation queries all child elements with `[role='menuitem']` to build the navigable item list.
- Arrow keys wrap around: pressing ArrowDown on the last item moves focus to the first, and vice versa.
- Home and End keys jump to the first and last menu item respectively.
- Spreads `restProps` onto the container for consumer customization.
- This is a compound component -- pair with MenuItem for individual menu actions.

## ARIA

- `role="menu"` -- identifies the container as a menu widget for presenting a list of actions.
- `aria-label` -- provides an accessible name describing the purpose of the menu.
- Child elements should use `role="menuitem"` with `tabindex="-1"` for focusable menu items.

## Keyboard

- ArrowDown: Moves focus to the next menu item, wrapping to the first item from the last.
- ArrowUp: Moves focus to the previous menu item, wrapping to the last item from the first.
- Home: Moves focus to the first menu item.
- End: Moves focus to the last menu item.
- A typed letter: moves to the next item whose name starts with it; repeating it cycles
- An item that is hidden or inert is skipped like a disabled one (the Roadmaps audit, 2026-12-16)
- Enter, Space: activate the item, by clicking one that is not natively a button or link
- On an item with a submenu: Enter, Space or ArrowRight opens it on its first item
- In a submenu: ArrowLeft or Escape closes it and returns to its parent item

### Submenus

A submenu is the consumer's markup, read from the DOM: an item with `aria-haspopup="menu"`, `aria-expanded="false"` and `aria-controls` naming a `role="menu"` element with an accessible name, which starts `hidden`. Clicking the parent toggles it; clicking a leaf or moving focus out of the menu closes every submenu. The menu is one tab stop. All from `shared/menu-keys.ts`, held to the `menu-submenu` contract.

## Props

- `label`: string (required) -- accessible name applied via `aria-label`.
- `children`: slot (required) -- menu item elements to render inside the menu (should have `role="menuitem"` and `tabindex="-1"`).
- `...restProps`: unknown -- additional attributes spread onto the container `<div>`.
- Wrapping (fixed): the arrow keys wrap from either end to the other.
- Closing (fixed): ArrowLeft or Escape closes a submenu; the menu itself is the consumer's to close.

## Native platform

- Decision: hand-rolled because no native element has APG menu semantics (<menu> is only a list) and arrow-key focus over menuitems must be scripted
- Uses: none (div role="menu")
- Could use: none
- Notes: In-page, not an overlay; it is the content a popover would hold. Watch, not adopted (2026-11-21, P23-T10): the focusgroup attribute could replace the scripted arrow-key focus, but it ships only in Chrome and Edge 150 (webstatus.dev, limited availability); Firefox has a positive position and no implementation, and WebKit lists concerns. Revisit when a second engine ships it.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <div> element with class="menu"
- [ ] Has aria-label attribute
- [ ] Has role="menu"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .menu in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/menu.html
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
