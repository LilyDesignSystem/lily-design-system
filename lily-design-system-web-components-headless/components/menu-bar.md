# MenuBar

A horizontal bar of menu triggers, using the WAI-ARIA menubar pattern with horizontal keyboard navigation between `[role="menuitem"]` descendants. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element — matching every framework's own port, which renders the same bare `<div role="menubar">`.

- Element: `<lily-menu-bar>`

## Usage

From the Storybook story, `components/menu-bar.stories.ts`.

```html
<lily-menu-bar label="Main menu"
  ><lily-menu-bar-button>File</lily-menu-bar-button><lily-menu-bar-button>Edit</lily-menu-bar-button
  ><lily-menu-bar-button>View</lily-menu-bar-button></lily-menu-bar
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.

## Keyboard

- `ArrowRight` — focus the next menu bar item, wrapping to the first.
- `ArrowLeft` — focus the previous menu bar item, wrapping to the last.
- `Home` — focus the first menu bar item.
- `End` — focus the last menu bar item.

## References

- `components/menu-bar/index.md` (canonical contract)
- WAI-ARIA Menu Bar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
