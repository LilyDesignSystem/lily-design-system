# HamburgerMenu

A `<div>` holding a toggle `<button>` and the `<nav>` it reveals, commonly used on mobile layouts. The element's children become the navigation content. Deviation note: the Svelte, React and Vue ports render the `<nav>` only while open; here, as in the HTML, Nunjucks and Alpine ports, it stays in the DOM and is `hidden` while closed, because light-DOM children have nowhere else to wait.

- Element: `<lily-hamburger-menu>`

## Usage

From the Storybook story, `components/hamburger-menu.stories.ts`.

```html
<lily-hamburger-menu label="Main menu"><a href="#">Home</a></lily-hamburger-menu>
```

## Attributes

- `label` — names the button and the navigation. Required: the words are yours.
- `open` — presence-based boolean; bindable (`el.toggleAttribute("open")` works both ways), reflected as aria-expanded on the button.

Fires a bubbling, composed "lily-change" CustomEvent<{ open: boolean }> whenever the state changes by user interaction.

## Keyboard

Enter/Space toggle (native `<button>` behaviour).

## References

- `components/hamburger-menu/index.md` (canonical contract)
- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/
