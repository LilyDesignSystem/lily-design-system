# MenuBarButton

One item in a MenuBar. Renders a native `<button role="menuitem">` with tabindex="-1" so focus is managed programmatically by the parent MenuBar's roving keyboard navigation, rather than the ordinary Tab order — confirmed against the Vue and HTML ports (a real `<button>`, not the `<div>` the component's own "Key Behaviors" prose mistakenly describes; the AGENTS.md "HTML tag" field agrees with the majority).

- Element: `<lily-menu-bar-button>`

## Usage

From the Storybook story, `components/menu-bar-button.stories.ts`.

```html
<lily-menu-bar-button>File</lily-menu-bar-button>
```

## Attributes

none beyond the standard rest-props.

## Keyboard

Arrow key focus movement is managed by the parent MenuBar; Enter/Space activate (native `<button>` behaviour).

## References

- `components/menu-bar-button/index.md` (canonical contract)
- WAI-ARIA Menu Bar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
