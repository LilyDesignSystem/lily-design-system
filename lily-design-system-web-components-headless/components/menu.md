# Menu

A list of actions or options triggered by a button, using the WAI-ARIA menu pattern with vertical keyboard navigation between `[role="menuitem"]` descendants. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element — matching every framework's own port, which renders the same bare `<div role="menu">`.

- Element: `<lily-menu>`

## Usage

From the Storybook story, `components/menu.stories.ts`.

```html
<lily-menu label="Actions"
  ><div
    role="menuitem"
    tabindex="0"
  >
    Cut
  </div>
  <div
    role="menuitem"
    tabindex="-1"
  >
    Copy
  </div>
  <div
    role="menuitem"
    tabindex="-1"
  >
    Paste
  </div></lily-menu
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.

## Keyboard

- `ArrowDown` — focus the next menu item, wrapping to the first.
- `ArrowUp` — focus the previous menu item, wrapping to the last.
- `Home` — focus the first menu item.
- `End` — focus the last menu item.

## References

- `components/menu/index.md` (canonical contract)
- WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
