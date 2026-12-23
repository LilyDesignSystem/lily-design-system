# ThemeSelectOption

A theme select option is a single `<option>` element for use inside a ThemeSelect dropdown. It represents one available theme choice such as light, dark, high-contrast, or system default. The component wraps the native HTML `<option>` element and accepts a value prop for the theme identifier and children for the visible label text.

Set `defaultValue` on the parent `ThemeSelect` for an initial theme, or use `value` and `onChange` there to control selection. Set `disabled` on an unavailable option. All accessibility behavior is provided automatically by the browser's native `<option>` element within the parent `<select>`.

## Implementation Notes

- Wraps native `<option>` element
- Uses `children` ReactNode for label text content
- Supports `selected` and `disabled` HTML attributes
- Spreads `...restProps` on the root `<option>` element
- Must be used inside a ThemeSelect component for proper semantics
- All text content comes through children and props for internationalization

## Props

- `value`: string (required) -- the theme identifier submitted when selected
- `selected` — optional legacy attribute. React recommends setting the selection on the parent select.
- `disabled`: boolean (default: false) -- whether this theme option is disabled
- `children`: ReactNode (required) -- option label text
- `...restProps`: Any additional HTML attributes passed to the `<option>` element

## Usage

```tsx
<ThemeSelect
  label="Theme"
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

- Native `<option>` keyboard behavior (managed by parent ThemeSelect / `<select>`)

## ARIA

- Native `<option>` provides built-in accessibility via the parent `<select>` element
- Screen readers announce the option text and selected state automatically

## References

- HTML option element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option
