# ColorInput

A native `<input type="color">` for browser-native colour picking.

- Element: `<lily-color-input>`

## Usage

From the Storybook story, `components/color-input.stories.ts`.

```html
<lily-color-input
  label="Accent colour"
  value="#2563eb"
></lily-color-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — default "#000000"; also exposed as a live `value` property that proxies to the inner `<input>`.
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<input>` (name, id, …).

## References

- `components/color-input/index.md` (canonical contract)
- MDN input type="color": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/color
