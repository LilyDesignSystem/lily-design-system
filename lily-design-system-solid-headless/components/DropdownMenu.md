# DropdownMenu

A dropdown menu triggered by a button that reveals a list of actions or options. Combines a toggle button with a conditionally rendered menu panel. When the menu opens, focus moves automatically to the first menu item. Common use cases include action menus, settings menus, and context-sensitive option lists.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the menu button; also displayed as button text.
- `open` — boolean, default false. Whether the menu is visible; bindable.
- `children` — JSX.Element, required. Menu items, each should have role="menuitem" and tabindex="-1".
- `...restProps` — additional HTML attributes spread onto the outer wrapper `<div>`.

## Usage

```tsx
<DropdownMenu
  label="Options"
  open={open}
  onChange={setOpen}
>
  <li
    role="menuitem"
    tabindex="-1"
  >
    Action
  </li>
</DropdownMenu>
```

```tsx
<DropdownMenu
  label="Options"
  open={open}
  onChange={setOpen}
>
  <li
    role="menuitem"
    tabindex="-1"
  >
    Edit
  </li>
  <li
    role="menuitem"
    tabindex="-1"
  >
    Duplicate
  </li>
  <li
    role="menuitem"
    tabindex="-1"
  >
    Delete
  </li>
</DropdownMenu>
```

```tsx
<DropdownMenu
  label="Actions"
  open={menuOpen}
  onChange={setMenuOpen}
>
  <li
    role="menuitem"
    tabindex="-1"
    onClick={() => handleAction("edit")}
  >
    Edit
  </li>
  <li
    role="menuitem"
    tabindex="-1"
    onClick={() => handleAction("delete")}
  >
    Delete
  </li>
</DropdownMenu>
```

## Keyboard

- Enter/Space on button: toggles the menu open/closed
- ArrowDown: moves focus to the next menu item (wraps to first)
- ArrowUp: moves focus to the previous menu item (wraps to last)
- Home: moves focus to the first menu item
- End: moves focus to the last menu item
- Escape: closes the menu and focuses the trigger
- Tab and Shift+Tab: close the menu, and focus goes on from what opened it (APG menu button; tasks.md P87-T16)
- A printable character: moves to the next item whose name starts with it, cycling (APG type-ahead)
- A disabled, hidden or inert item is skipped, and Enter and Space never run its action

## Accessibility

- aria-haspopup="true" on the trigger button indicates it opens a menu
- aria-expanded communicates whether the menu is shown
- aria-label on both button and menu provides accessible names
- role="menu" on the menu container identifies it as a menu widget
- Consumer provides role="menuitem" on each child item

## Internationalization

- The label prop accepts any string; consumers provide localized text

## References

- WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
- WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
- WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem
