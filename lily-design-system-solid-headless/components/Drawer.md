# Drawer

A panel that slides in from an edge of the viewport, typically used for navigation menus, filters, or supplementary content. Renders conditionally based on the open state as a native `<dialog>` opened with showModal(), so it is really modal. The side prop indicates which edge via a data-side attribute for consumer positioning and animation styles.

## Props

- `class` — string, optional. CSS class name.
- `open` — boolean, default false. Whether the drawer is visible; bindable.
- `label` — string, required. Accessible name for the drawer.
- `side` — "left" | "right" | "top" | "bottom", default "left". Edge the drawer enters from.
- `children` — JSX.Element, required. Drawer content.
- `...restProps` — additional HTML attributes spread onto the `<dialog>`.

## Usage

```tsx
<Drawer
  label="Nav"
  open={open}
  onChange={setOpen}
  side="left"
>
  Content
</Drawer>
```

```tsx
<Drawer
  label="Navigation"
  open={open}
  onChange={setOpen}
  side="left"
>
  <nav>...</nav>
</Drawer>
```

```tsx
<Drawer
  label="Filters"
  open={showFilters}
  onChange={setShowFilters}
  side="right"
>
  <form>...</form>
</Drawer>
```

## Keyboard

- Escape: closes the drawer (keydown or the native cancel event)
- Tab: stays inside while open (showModal())

## Accessibility

- role="dialog" provided natively by the `<dialog>` element
- aria-label provides the accessible name
- aria-modal="true" is true: showModal() makes the page behind inert and traps Tab
- focus moves inside on open and returns to the opener on close
- tabindex="-1" allows programmatic focus management
- data-side attribute conveys position for consumer styling

## Internationalization

- The label prop accepts any string; consumers provide localized text

## References

- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
