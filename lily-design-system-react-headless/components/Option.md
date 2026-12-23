# Option

An option component wraps the native HTML `<option>` element for use inside `<select>` elements. It accepts a value prop for the form submission value and renders children as the visible option label text.

Use the parent select's `defaultValue` to set an initial choice, or `value` and `onChange` to manage selection in React. The option can be disabled independently.

## Implementation Notes

- Wraps native `<option>` element
- Uses `children` ReactNode for label text content
- Supports `selected` and `disabled` HTML attributes
- Spreads `...restProps` on the root `<option>` element
- All text content comes through children and props for internationalization

## Props

- `value`: string (required) -- the option value submitted with the form
- `selected`: boolean (default: false) -- whether this option is pre-selected
- `disabled`: boolean (default: false) -- whether this option is disabled
- `children`: ReactNode (required) -- option label text
- `...restProps`: Any additional HTML attributes passed to the `<option>` element

## Usage

```tsx
<select
  aria-label="Country"
  defaultValue="uk"
>
  <Option value="us">United States</Option>
  <Option value="uk">United Kingdom</Option>
</select>
```

## Keyboard Interactions

- Native `<option>` keyboard behavior (managed by parent `<select>`)

## ARIA

- Native `<option>` provides built-in accessibility via the parent `<select>` element
- Screen readers announce the option text and selected state automatically

## References

- HTML option element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/option
