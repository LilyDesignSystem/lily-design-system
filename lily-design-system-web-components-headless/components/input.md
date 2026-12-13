# Input

A generic native `<input>` whose `type` is configurable — unlike this catalog's more specific *Input components (TextInput, EmailInput, …), which each hardcode their own `type`.

- Element: `<lily-input>`

## Usage

From the Storybook story, `components/input.stories.ts`.

```html
<lily-input label="Name"></lily-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `type` — default "text"; any valid HTML input type.
- `value` — initial value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (placeholder, maxlength, pattern, …).

## References

- `components/input/index.md` (canonical contract)
