# SplitButton

A headless split button: a primary action button paired with a related- actions menu trigger. Renders a `<div role="group">` containing two `<button>` elements (primary + menu trigger) followed by a menu container that holds the consumer-supplied menu content. The consumer is expected to wire `menuOpen` up to the controlled state and call `onMenuToggle` from the trigger to flip it.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. aria-label for the group.
- `primaryLabel` — string, required. Text/label for the primary button.
- `menuLabel` — string, required. aria-label for the menu trigger button.
- `menuOpen` — boolean, default false. Whether the dropdown menu is open.
- `disabled` — boolean, default false. Disables both buttons.
- `onPrimaryClick` — (event: MouseEvent) => void, optional. Primary action handler.
- `onMenuToggle` — (event: MouseEvent) => void, optional. Menu toggle handler.
- `children` — JSX.Element, optional. The menu content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<SplitButton
  label="Save options"
  primaryLabel="Save"
  menuLabel="More save options"
  menuOpen={open}
  onPrimaryClick={handleSave}
  onMenuToggle={() => setOpen(!open)}
>
  <Menu label="More save options">…</Menu>
</SplitButton>
```

## Keyboard

- Tab to focus primary; Tab again to focus the menu trigger
- Enter / Space activates either button

## Accessibility

- role="group" wraps the pair with aria-label
- Menu trigger has aria-haspopup="menu" and aria-expanded reflecting menuOpen
- Menu container hidden when not open (via the hidden attribute)

## Internationalization

- All visible and aria text consumer-supplied via label, primaryLabel, menuLabel

## References

- WAI-ARIA Menu Button: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
