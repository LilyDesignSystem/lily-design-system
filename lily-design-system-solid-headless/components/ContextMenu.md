# ContextMenu

A headless context menu that displays a list of actions relevant to the current context, typically triggered by a right-click or long-press. When opened, focus moves to the first menu item automatically. Arrow keys navigate between items with wrapping, and Escape closes the menu. Consumers trigger opening externally and provide role="menuitem" children. Used with ContextMenuItem children.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the context menu via aria-label.
- `open` — boolean, default false. Whether the menu is visible; bindable for two-way control.
- `children` — JSX.Element, required. Menu item content (should include role="menuitem" elements).
- `...restProps` — additional HTML attributes spread onto the menu `<div>`.

## Usage

```tsx
<ContextMenu
  label="Actions"
  open={open}
  onChange={setOpen}
>
  <ContextMenuItem>Cut</ContextMenuItem>
</ContextMenu>
```

```tsx
<ContextMenu
  label="Actions"
  open={open}
  onChange={setOpen}
>
  <li
    role="menuitem"
    tabindex="-1"
  >
    Cut
  </li>
  <li
    role="menuitem"
    tabindex="-1"
  >
    Copy
  </li>
  <li
    role="menuitem"
    tabindex="-1"
  >
    Paste
  </li>
</ContextMenu>
```

## Keyboard

- ArrowDown: Move focus to the next menu item (wraps to first)
- ArrowUp: Move focus to the previous menu item (wraps to last)
- Home: Move focus to the first menu item
- End: Move focus to the last menu item
- Escape: Close the menu
- Tab and Shift+Tab: close the menu, and focus goes on from what opened it (APG menu button; tasks.md P87-T16)
- A printable character: moves to the next item whose name starts with it, cycling (APG type-ahead)
- A disabled, hidden or inert item is skipped, and Enter and Space never run its action

## Accessibility

- role="menu" identifies the container as a menu widget
- aria-label provides an accessible name for the menu
- Focus is automatically moved to the first menuitem when opened, by a createEffect

## Internationalization

- The label prop provides the accessible name; no hardcoded strings
- All menu item content is provided by consumers through children

## References

- WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
