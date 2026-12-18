# ContextMenu

A menu that appears on right-click or long-press: a `<div role="menu">`, shown/hidden via its own `open` attribute (bindable — `el.toggleAttribute("open")` works both ways, matching Dialog's `open` idiom in this catalog). The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). The consumer triggers opening externally (e.g. via a contextmenu event handler) and supplies role="menuitem" children (ContextMenuItem).

- Element: `<lily-context-menu>`

## Usage

From the Storybook story, `components/context-menu.stories.ts`.

```html
<lily-context-menu
  label="Actions"
  open
  ><lily-context-menu-item>Cut</lily-context-menu-item
  ><lily-context-menu-item>Copy</lily-context-menu-item
  ><lily-context-menu-item>Paste</lily-context-menu-item></lily-context-menu
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the menu, via aria-label.
- `open` — presence-based boolean; bindable. Absent by default (starts hidden).
- `...rest` — spread onto the container.

## Keyboard

- `ArrowDown` — move focus to the next menu item (wraps to first)
- `ArrowUp` — move focus to the previous menu item (wraps to last)
- `Home` — move focus to the first menu item
- `End` — move focus to the last menu item
- `Escape` — close the menu (removes `open`) and fire a bubbling, composed "lily-close" CustomEvent, matching Dialog/TourList's contract in this catalog.
- `Tab` / `Shift+Tab` — close the menu and fire "lily-close"; focus goes on from what opened it (tasks.md P87-T16).
- A printable character — move to the next item whose name starts with it. A disabled, hidden or inert item is skipped, and Enter and Space never run its action.

## Accessibility

focus is automatically moved to the first [role=menuitem] when the menu transitions to open.

## References

- `components/context-menu/index.md` (canonical contract)
- WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
