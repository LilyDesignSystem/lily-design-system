# DropdownMenu

A menu that opens below a trigger button: a `<div>` wrapper containing a `<button>` trigger and a `<div role="menu">` panel. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. Bindable on `open`.

- Element: `<lily-dropdown-menu>`

## Usage

From the Storybook story, `components/dropdown-menu.stories.ts`.

```html
<lily-dropdown-menu
  label="Options"
  open
  ><li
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
  </li></lily-dropdown-menu
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the menu button; also displayed as the button's visible text (per the canonical contract).
- `open` — presence-based boolean; bindable.
- `...rest` — spread onto the outer wrapper.

## Keyboard

- Enter/Space on the button — toggles the menu open/closed (native `<button>` behaviour)
- `ArrowDown` — move focus to the next menu item (wraps to first)
- `ArrowUp` — move focus to the previous menu item (wraps to last)
- `Home` — move focus to the first menu item
- `End` — move focus to the last menu item
- `Escape` — close the menu and, while focus is in it, return focus to the trigger button (as a chosen item does; focus an item's action moved elsewhere stays there), firing a bubbling, composed "lily-close" CustomEvent (matching Dialog's contract in this catalog)
- `Tab` / `Shift+Tab` — close the menu and fire "lily-close"; focus goes on from what opened it (tasks.md P87-T16).
- A printable character — move to the next item whose name starts with it. A disabled, hidden or inert item is skipped, and Enter and Space never run its action.

## Accessibility

focus is automatically moved to the first [role=menuitem] when the menu transitions to open.

## References

- `components/dropdown-menu/index.md` (canonical contract)
- WAI-ARIA Menu Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubutton/
- WAI-ARIA menu role: https://www.w3.org/TR/wai-aria-1.2/#menu
- WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem
