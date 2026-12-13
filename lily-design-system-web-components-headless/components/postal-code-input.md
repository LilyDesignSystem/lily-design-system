# PostalCodeInput

A native `<input type="text">` (not "number" — postal codes may contain letters or dashes) with autocomplete="postal-code". Companion: postal-code-view.

- Element: `<lily-postal-code-input>`

## Usage

From the Storybook story, `components/postal-code-input.stories.ts`.

```html
<lily-postal-code-input label="Postal code"></lily-postal-code-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (placeholder, pattern, maxlength, …).

## References

- `components/postal-code-input/index.md` (canonical contract)
