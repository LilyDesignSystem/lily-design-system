# TextAreaInput

A native `<textarea>` for multi-line text entry.

- Element: `<lily-text-area-input>`

## Usage

From the Storybook story, `components/text-area-input.stories.ts`.

```html
<lily-text-area-input
  label="Comments"
  rows="4"
></lily-text-area-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial text; also a live `value` property.
- `rows` — number of visible text rows (browser default if unset).
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<textarea>`.

## Keyboard

standard native textarea editing; Enter inserts a new line rather than submitting a containing form.

## References

- `components/text-area-input/index.md` (canonical contract)
