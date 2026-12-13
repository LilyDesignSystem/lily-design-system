# HiddenInput

A native `<input type="hidden">` for including data in form submission. Hidden inputs are not perceivable by any user, so no ARIA attributes are applied.

- Element: `<lily-hidden-input>`

## Usage

From the Storybook story, `components/hidden-input.stories.ts`.

```html
<lily-hidden-input
  name="csrf-token"
  value="abc123"
></lily-hidden-input>
```

## Attributes

- `name` — REQUIRED. The form field name.
- `value` — default ""; also exposed as a live `value` property that proxies to the inner `<input>`.
- `...rest` — spread onto the `<input>` (id, data-*, …).

## References

- `components/hidden-input/index.md` (canonical contract)
- HTML hidden input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/hidden
