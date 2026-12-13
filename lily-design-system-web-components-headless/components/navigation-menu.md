# NavigationMenu

A site-wide navigation menu with links. Renders a native `<nav>`, which implicitly carries the navigation landmark role.

- Element: `<lily-navigation-menu>`

## Usage

From the Storybook story, `components/navigation-menu.stories.ts`.

```html
<lily-navigation-menu label="Main navigation"
  ><a href="/">Home</a> <a href="/about">About</a>
  <a href="/contact">Contact</a></lily-navigation-menu
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label, distinguishing this nav landmark from others on the page.
- `overflow` — optional boolean attribute. Overflow mode: the children must be `<li>` items; they are placed in `<ul class="navigation-menu-list">` beside a hidden "More" item, and a ResizeObserver moves the items that do not fit into a disclosure. Publishes data-overflow="true" on the nav. Without JavaScript the links simply wrap. The set of items must not change while the element is connected.
- `more-label` — REQUIRED with overflow. The More button's accessible name.

## Keyboard (overflow mode)

Enter / Space toggle the More button; Escape closes the list and returns focus to the button; a click outside closes it.

## References

- `components/navigation-menu/index.md` (canonical contract)
- WAI-ARIA Navigation Landmark: https://www.w3.org/TR/wai-aria-1.2/#navigation
