# ContextMenuItem

One item in a ContextMenu. A `<div role="menuitem" tabindex="-1">` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. tabindex="-1" supports roving focus managed by the parent ContextMenu (ArrowUp/ArrowDown). Must be placed inside a role="menu" container.

- Element: `<lily-context-menu-item>`

## Usage

From the Storybook story, `components/context-menu-item.stories.ts`.

```html
<lily-context-menu-item>Cut</lily-context-menu-item>
```

## References

- `components/context-menu-item/index.md` (canonical contract)
- WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
