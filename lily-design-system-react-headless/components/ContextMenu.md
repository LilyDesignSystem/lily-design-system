# ContextMenu

A context menu provides a list of actions relevant to the current context, typically triggered by a right-click or long-press. The menu appears near the pointer and offers contextual options such as cut, copy, paste, or custom actions.

This component manages menu visibility, keyboard navigation, and focus. When opened, focus moves to the first available item or to the menu itself if none are available. Arrow keys navigate between items with wrapping, and Escape closes the menu. Consumers trigger opening externally (e.g., via a `contextmenu` event handler) and provide `role="menuitem"` children.

## Implementation Notes

- Renders a `<div>` with `role="menu"` and `aria-label`, conditionally shown when `open` is true
- Supports controlled component usage for the `open` prop
- `useRef` tracks the menu element reference for focus management
- A choice that opens a submenu or calls `preventDefault()` keeps the menu open.
- Without native popovers, outside presses request dismissal and Escape returns focus to the opener.
- Keyboard handler navigates items with ArrowDown/ArrowUp (wrapping), Home/End, and Escape to close
- Spreads `restProps` onto the menu container

## Props

- `label`: string (required) -- accessible name for the context menu via `aria-label`
- `open`: boolean (default: false) -- whether the menu is visible; controlled
- `onChange`: (open: boolean) => void (optional) -- update the parent’s open state when the menu requests dismissal
- `onKeyDown` and `onClick` run before the built-in handlers and can cancel their actions with `preventDefault()`
- `children`: ReactNode (required) -- menu item content (should include `role="menuitem"` elements)

## Usage

```tsx
<ContextMenu
  label="Actions"
  open={isOpen}
  onChange={setIsOpen}
>
  <li
    role="menuitem"
    tabIndex={-1}
  >
    Cut
  </li>
  <li
    role="menuitem"
    tabIndex={-1}
  >
    Copy
  </li>
  <li
    role="menuitem"
    tabIndex={-1}
  >
    Paste
  </li>
</ContextMenu>
```

## Keyboard Interactions

- ArrowDown: Move focus to the next menu item (wraps to first)
- ArrowUp: Move focus to the previous menu item (wraps to last)
- Home: Move focus to the first menu item
- End: Move focus to the last menu item
- Escape: Close the menu
- Tab and Shift+Tab: close the menu, and focus goes on from what opened it (APG menu button; tasks.md P87-T16)
- A printable character: moves to the next item whose name starts with it, cycling (APG type-ahead)
- A disabled, hidden or inert item is skipped, and Enter and Space never run its action

## ARIA

- `role="menu"` -- identifies the container as a menu widget
- `aria-label` -- provides an accessible name for the menu

## References

- WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
