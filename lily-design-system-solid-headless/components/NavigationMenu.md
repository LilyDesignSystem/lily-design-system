# NavigationMenu

A headless navigation menu that provides a semantic `<nav>` landmark with an accessible label for site-wide or section-level navigation. It enables screen reader users to quickly locate and jump to the navigation area using landmark navigation. Suitable for primary navigation bars, sidebar navigation, footer navigation, and any grouped set of navigation links.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label to distinguish this nav landmark.
- `overflow` — boolean, optional (default false). Overflow mode: renders the list (`<ul class="navigation-menu-list">`, so your children must be `<li>` items) and a hidden "More" item; a ResizeObserver moves the items that do not fit into a disclosure. Publishes data-overflow="true" on the root. Without JavaScript the links simply wrap. The set of items must not change while mounted: give the component a new `key` when it does.
- `moreLabel` — string, required when overflow is set. The More button's accessible name (no English from us).
- `children` — JSX.Element, required. Navigation content (links, lists, nested menus).
- `...restProps` — additional HTML attributes spread onto the `<nav>`.

## Usage

```tsx
<NavigationMenu label="Main navigation">
  <a href="/">Home</a>
</NavigationMenu>
```

```tsx
<NavigationMenu label="Main navigation">
  <a href="/">Home</a>
  <a href="/about">About</a>
</NavigationMenu>
```

```tsx
<NavigationMenu label="Footer navigation">
  <ul>
    <li>
      <a href="/privacy">Privacy Policy</a>
    </li>
    <li>
      <a href="/terms">Terms of Service</a>
    </li>
  </ul>
</NavigationMenu>
```

```tsx
<NavigationMenu
  label="Main navigation"
  overflow
  moreLabel="More"
>
  <li>
    <a href="/">Home</a>
  </li>
  <li>
    <a href="/about">About</a>
  </li>
</NavigationMenu>
```

## Keyboard

- None by default — a passive container; links use the browser's Tab and Enter.
- Overflow mode: Enter / Space toggle the More button; Escape closes the list and returns focus to the button; Tab moves through the moved links in order; a click outside closes it. The opened list is in normal flow.

## Accessibility

- `<nav>` element implicitly has role="navigation", making it a navigation landmark
- aria-label distinguishes this navigation from other `<nav>` landmarks on the page

## Internationalization

- The label prop accepts any translated string
- All navigation content comes through the children prop
- No hardcoded user-facing strings

## References

- WAI-ARIA Navigation Landmark: https://www.w3.org/TR/wai-aria-1.2/#navigation
- WAI-ARIA Landmarks: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/
