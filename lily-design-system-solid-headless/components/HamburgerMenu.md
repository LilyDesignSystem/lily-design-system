# HamburgerMenu

A hamburger menu toggle button that reveals or hides a navigation panel. Commonly used on mobile layouts and compact interfaces to conserve screen space by hiding the primary navigation behind a toggle control. Manages ARIA attributes linking the toggle button to the navigation panel via aria-controls and aria-expanded.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. No default: the words are yours. Accessible name for the toggle button and navigation region.
- `open` — boolean, default false. Bindable boolean controlling whether the navigation panel is visible.
- `children` — JSX.Element, required. Navigation content rendered when the menu is open.
- `...restProps` — additional HTML attributes spread onto the outer div wrapper.

## Usage

```tsx
<HamburgerMenu
  label="Main menu"
  open={open}
  onChange={setOpen}
>
  {children}
</HamburgerMenu>
```

```tsx
<HamburgerMenu
  label="Main menu"
  open={open}
  onChange={setOpen}
>
  <nav>
    <ul>
      <li>
        <a href="/">Home</a>
      </li>
      <li>
        <a href="/about">About</a>
      </li>
    </ul>
  </nav>
</HamburgerMenu>
```

```tsx
<HamburgerMenu
  label="Main menu"
  open={menuOpen}
  onChange={setMenuOpen}
>
  <ul>
    <li>
      <a href="/dashboard">Dashboard</a>
    </li>
    <li>
      <a href="/settings">Settings</a>
    </li>
  </ul>
</HamburgerMenu>
```

## Keyboard

- Enter: Toggles the menu open/closed when the button has focus
- Space: Toggles the menu open/closed when the button has focus
- Tab: Moves focus to/from the toggle button and into the navigation content when open

## Accessibility

- aria-label on the button provides an accessible name for the toggle control
- aria-expanded on the button indicates whether the navigation panel is visible
- aria-controls on the button references the id of the navigation panel
- role="navigation" on the content container identifies it as a navigation landmark
- aria-label on the navigation container provides an accessible name for the landmark

## Internationalization

- The label prop supplies the accessible name in your language
- All content comes through the children prop

## References

- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/
