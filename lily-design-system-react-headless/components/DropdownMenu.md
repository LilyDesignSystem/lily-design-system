# DropdownMenu

A dropdown menu triggered by a button that reveals a list of actions or options. This component combines a toggle button with a menu panel, providing a compact way to present multiple actions or choices without taking up permanent screen space. Common use cases include action menus, settings menus, context-sensitive options, and navigation.

The component manages its own focus lifecycle: when the menu opens, focus moves automatically to the first menu item. Arrow key navigation cycles through items with wrapping, and Escape closes the menu. The trigger button communicates its state to assistive technology via `aria-haspopup` and `aria-expanded`.

## Implementation Notes

- Renders a wrapper `<div>` containing a `<button>` trigger and a conditionally rendered menu `<div>`
- Supports controlled component usage for the `open` prop
- Uses `useRef` to track the `menuRef` DOM reference for querying menu items
- Enter, Space and ArrowDown open the menu on the checked item or the first, ArrowUp on the last; a pointer opening focuses the menu itself
- Menu items are found in the page when a key is pressed, so they can change while the menu is open
- ArrowDown/ArrowUp navigation wraps around from last to first and first to last
- Home and End keys jump to first and last menu items respectively
- Tab closes the menu and goes on from the button; Shift+Tab goes to the control before it
- A typed letter moves to the next item that starts with it; disabled, hidden and nested-submenu items are skipped, and Enter never runs a disabled item
- Escape key closes the menu; when Escape or a chosen item closes it with focus inside, focus goes to the trigger
- The trigger button displays the `label` text and uses it as `aria-label`
- Spreads `restProps` onto the outer wrapper `<div>`

A submenu trigger or a cancelled choice keeps the menu open. An outside press closes it even without native popovers. Escape returns focus to the trigger if focus is still inside the popup.

## Props

- `label`: string (required) -- accessible name for the menu button, also displayed as button text
- `menuLabel`: string (optional) -- the menu's own name, when the button's `label` also says the current value ("Language: English"); defaults to `label`
- `subjectLabel`: string (optional) -- what the menu acts on, shown first in the menu and naming it
- `trigger`: ReactNode (optional) -- the button's content in place of `label`, which still names it
- `initialFocus`: "checked" | "first" (default: "checked") -- where a key opening puts focus; "first" for actions followed by a group of choices
- `triggerAttributes`: object (optional) -- more attributes for the button, such as `disabled`, a class or a style with `anchorName`; a disabled or `aria-disabled="true"` button cannot open the menu
- `popupAttributes`: object (optional) -- more attributes for the popup, such as a class or a style with `positionAnchor`. Trigger and popup handlers run first and can cancel the default action with `preventDefault()`
- `open`: boolean (default: false) -- whether the menu is visible; controlled
- `children`: ReactNode (required) -- menu items, each should have `role="menuitem"` and `tabindex="-1"`

## Usage

```tsx
<DropdownMenu
  label="Options"
  open={isOpen}
  onChange={setIsOpen}
>
  <li
    role="menuitem"
    tabIndex={-1}
  >
    Edit
  </li>
  <li
    role="menuitem"
    tabIndex={-1}
  >
    Duplicate
  </li>
  <li
    role="menuitem"
    tabIndex={-1}
  >
    Delete
  </li>
</DropdownMenu>
```

```tsx
import { useState } from "react";
import DropdownMenu from "./DropdownMenu";

export function ItemActions({ onAction }: { onAction: (action: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function handleAction(action: string) {
    onAction(action);
    setMenuOpen(false);
  }

  return (
    <DropdownMenu
      label="Actions"
      open={menuOpen}
      onChange={setMenuOpen}
    >
      <li
        role="menuitem"
        tabIndex={-1}
        onClick={() => handleAction("edit")}
      >
        Edit
      </li>
      <li
        role="menuitem"
        tabIndex={-1}
        onClick={() => handleAction("delete")}
      >
        Delete
      </li>
    </DropdownMenu>
  );
}
```

## Keyboard Interactions

- Enter or Space (on button): toggles the menu open/closed
- ArrowDown: moves focus to the next menu item, wraps from last to first
- ArrowUp: moves focus to the previous menu item, wraps from first to last
- Home: moves focus to the first menu item
- End: moves focus to the last menu item
- Escape: closes the menu and focuses the trigger

## ARIA

- `aria-haspopup="true"` -- on the trigger button, indicates it opens a menu
- `aria-expanded="{open}"` -- on the trigger button, communicates whether the menu is currently shown
- `aria-label="{label}"` -- on both the trigger button and the menu, provides an accessible name
- `role="menu"` -- on the menu container, identifies it as a menu widget
- `role="menuitem"` -- expected on each child item provided by the consumer

## References

- WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
- WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
- WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem
