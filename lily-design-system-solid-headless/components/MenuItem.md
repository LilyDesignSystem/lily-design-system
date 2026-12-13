# MenuItem

A headless menu item representing a single action or option within a menu, dropdown menu, or navigation menu. It renders a `<div>` with role="menuitem" and tabindex="-1" for proper menu keyboard navigation. The parent menu component manages focus between items with ArrowUp/ArrowDown keys.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Menu item content (text, shortcut hint, etc.).
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<MenuItem>New File</MenuItem>
```

```tsx
<Menu label="File">
  <MenuItem>New File</MenuItem>
  <MenuItem>Open File</MenuItem>
  <MenuItem>Save</MenuItem>
</Menu>
```

```tsx
<MenuItem onClick={() => handleNew()}>New File</MenuItem>
```

```tsx
<MenuItem aria-disabled="true">Paste</MenuItem>
```

```tsx
<MenuItem
  aria-haspopup="true"
  aria-expanded={submenuOpen}
>
  Recent Files
</MenuItem>
```

## Keyboard

- ArrowUp/ArrowDown: focus movement managed by parent Menu
- Enter/Space: activate the menu item (consumer-provided handler)
- Home/End: move to first/last item (handled by parent Menu)

## Accessibility

- role="menuitem" identifies this as a menu item
- tabindex="-1" for roving focus management by the parent menu
- Supports aria-disabled for disabled state
- Supports aria-haspopup and aria-expanded for submenu triggers
- Must be placed within a role="menu" or role="menubar" container

## Internationalization

- All visible content is provided through the children prop
- No hardcoded user-facing strings

## References

- WAI-ARIA Menu Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu/
- WAI-ARIA menuitem role: https://www.w3.org/TR/wai-aria-1.2/#menuitem
