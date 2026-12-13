# Menu

A headless menu container using the ARIA menu role with full vertical keyboard navigation. It renders a `<div>` with role="menu" and manages focus movement between child menuitem elements via arrow keys. Menus present a list of discrete actions or commands, such as context menus, action menus triggered by buttons, or dropdown menus.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name applied via aria-label.
- `children` — JSX.Element, required. Menu item elements (should have role="menuitem" and tabindex="-1").
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Menu label="Actions">
  <div
    role="menuitem"
    tabindex="-1"
  >
    Cut
  </div>
</Menu>
```

```tsx
<Menu label="Actions">
  <div
    role="menuitem"
    tabindex="-1"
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
  </div>
</Menu>
```

```tsx
<Menu label="File actions">
  {actions.map((action) => (
    <div
      role="menuitem"
      tabindex="-1"
      onClick={() => handleAction(action)}
    >
      {action.label}
    </div>
  ))}
</Menu>
```

## Keyboard

- ArrowDown: move focus to next menu item, wrapping from last to first
- ArrowUp: move focus to previous menu item, wrapping from first to last
- Home: move focus to the first menu item
- End: move focus to the last menu item

## Accessibility

- role="menu" identifies the container as a menu widget for actions
- aria-label provides an accessible name describing the menu purpose
- Child elements should use role="menuitem" with tabindex="-1"

## Internationalization

- The label prop accepts any translated string
- All menu item content comes through the children prop
- No hardcoded user-facing strings

## References

- WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
