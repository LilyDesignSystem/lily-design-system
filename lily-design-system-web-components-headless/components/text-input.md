# TextInput

A native `<input type="text">`. No visible `<label>` is rendered — the consumer supplies the accessible name via `label` (aria-label) and may wrap the element in their own `<label>` if they want visible text too.

- Element: `<lily-text-input>`

## Usage

From the Storybook story, `components/text-input.stories.ts`.

```html
<lily-text-input label="Name"></lily-text-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property that proxies to the inner `<input>` (so `el.value` reads/writes it directly, same shape as a real form control).
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (placeholder, maxlength, pattern, …).

## Keyboard

none beyond native `<input>` text-editing behaviour.

## References

- `components/text-input/index.md` (canonical contract)
