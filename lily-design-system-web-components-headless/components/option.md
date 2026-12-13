# Option

A native `<option>` for use inside a `<select>` (this catalog's Select component, or a plain native `<select>`). The consumer's light-DOM children become the option's label text.

- Element: `<lily-option>`

## Usage

From the Storybook story, `components/option.stories.ts`.

```html
<lily-option value="ada">Ada Lovelace</lily-option>
```

## Attributes

- `value` — REQUIRED. The value submitted with the form.
- `selected`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<option>`.

## References

- `components/option/index.md` (canonical contract)
