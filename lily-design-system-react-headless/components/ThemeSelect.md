# ThemeSelect

A theme select is a headless component that allows users to switch between different visual themes or color schemes using a native `<select>` dropdown. It is commonly used to offer light, dark, high-contrast, or other visual modes, enhancing personalization and accessibility by letting users adapt the interface to their preferences or environment.

The consumer provides ThemeSelectOption elements as children to define the available themes. The component uses `aria-label` for accessible naming and supports controlled component usage for the selected theme.

## Implementation Notes

- Renders a single `<select>` element containing ThemeSelectOption children
- Keeps a single selected theme even if a form builder forwards `multiple`
- Supports controlled component usage for the `value` prop
- Uses `ReactNode` for the `children` prop to render ThemeSelectOption elements
- The consumer is responsible for applying the selected theme value to the page (e.g., setting a CSS class or data attribute on the document)
- Spreads `restProps` onto the select element for consumer extensibility
- Compound component: pair with ThemeSelectOption for each theme choice

A nonblank `aria-label` overrides `label`. Omit both to use a visible HTML label. A blank override leaves the supplied label intact.

## Props

- `label` — accessible name when the control has no visible label.
- `value` — optional controlled string. Update it from `onChange`.
- `defaultValue` — initial value when `value` is omitted. Defaults to the first available option. The browser keeps edits and handles form reset.
- `children`: ReactNode (required) -- ThemeSelectOption elements representing available themes
- `...restProps`: unknown -- additional attributes spread onto the select element

## Usage

```tsx
<ThemeSelect
  label="Theme"
  value={value}
  onChange={setValue}
>
  <ThemeSelectOption value="light">Light</ThemeSelectOption>
  <ThemeSelectOption value="dark">Dark</ThemeSelectOption>
</ThemeSelect>
```

```tsx
<ThemeSelect
  label="Color scheme"
  value={theme}
  onChange={setTheme}
>
  <ThemeSelectOption value="light">Light</ThemeSelectOption>
  <ThemeSelectOption value="dark">Dark</ThemeSelectOption>
  <ThemeSelectOption value="high-contrast">High Contrast</ThemeSelectOption>
  <ThemeSelectOption value="system">System Default</ThemeSelectOption>
</ThemeSelect>
```

## Keyboard Interactions

- Tab: Moves focus to and from the select element (native browser behavior)
- Space/Enter: Opens the dropdown list when focused (native browser behavior)
- Arrow Up/Down: Navigates through theme options (native browser behavior)
- Escape: Closes the dropdown list (native browser behavior)

## ARIA

- `aria-label={label}` -- provides an accessible name for the theme select since there is no visible `<label>` element

## References

- MDN select element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select
- WCAG 1.4.12 Text Spacing (theme customization): https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html
