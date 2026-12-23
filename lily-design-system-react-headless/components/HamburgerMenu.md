# HamburgerMenu

A hamburger menu is a headless toggle button that reveals or hides a navigation panel. It is commonly used on mobile layouts and compact interfaces to conserve screen space by hiding the primary navigation behind a toggle control.

When activated, the button toggles the visibility of a navigation region containing links, menus, or other navigational content provided by the consumer. The component manages ARIA attributes for accessibility, linking the toggle button to the navigation panel via `aria-controls` and communicating the open/closed state via `aria-expanded`.

## Implementation Notes

- Renders a `<div>` wrapper containing a `<button>` toggle and a conditional navigation region
- The button uses `aria-expanded` and `aria-controls` to communicate state to assistive technologies
- The navigation region uses `role="navigation"` with `aria-label` for landmark identification
- A unique `menuId` is generated using React’s `useId()` for the `aria-controls`/`id` link
- Supports controlled component usage for the `open` prop
- Navigation content is conditionally rendered, removing it from the DOM when closed
- Uses `ReactNode` for the `children` prop

The trigger references the mounted panel only while open. Set `aria-disabled="true"` to keep the trigger focusable while blocking activation. A cancelled click leaves the panel unchanged. Closing a panel with focus inside returns focus to the trigger.

## Props

- `label`: string (required) -- accessible name for the toggle button and the navigation region
- `open`: boolean (default: false) -- controlled boolean indicating whether the navigation panel is visible
- `children`: ReactNode (required) -- navigation content rendered when the menu is open
- `...restProps`: unknown -- additional attributes spread onto the outer `<div>` wrapper

## Usage

```tsx
<HamburgerMenu
  label="Main menu"
  open={isOpen}
  onChange={setIsOpen}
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
  label="Menu"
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

## Keyboard Interactions

- Enter: Toggles the menu open/closed when the button has focus (native button behavior)
- Space: Toggles the menu open/closed when the button has focus (native button behavior)
- Escape closes an open panel unless a nested control handles it.
- Tab: Moves focus to/from the toggle button and into the navigation content when open

## ARIA

- `aria-label={label}` -- on the button, provides an accessible name for the toggle control
- `aria-expanded={open}` -- on the button, indicates whether the navigation panel is currently visible
- `aria-controls={menuId}` -- on the button, references the id of the navigation panel
- `role="navigation"` -- on the content container, identifies it as a navigation landmark
- `aria-label={label}` -- on the navigation container, provides an accessible name for the landmark

## References

- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
- WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/
