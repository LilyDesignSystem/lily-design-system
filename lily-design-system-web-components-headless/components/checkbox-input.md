# CheckboxInput

A native `<input type="checkbox">` for toggling a boolean value. No visible `<label>` is rendered — the consumer supplies the accessible name via `label` (aria-label).

- Element: `<lily-checkbox-input>`

## Usage

From the Storybook story, `components/checkbox-input.stories.ts`.

```html
<lily-checkbox-input label="Subscribe to newsletter"></lily-checkbox-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `checked` — presence-based boolean; also exposed as a live `checked` property that proxies to the inner `<input>`.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (name, value, id, …).

## Keyboard

Space toggles, Tab moves focus — native `<input>` behaviour.

## References

- `components/checkbox-input/index.md` (canonical contract)
- WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
