# Select

A native `<select>` dropdown containing consumer-provided `<option>` children.

- Element: `<lily-select>`

## Usage

From the Storybook story, `components/select.stories.ts`.

```html
<lily-select label="Colour"
  ><option value="red">Red</option>
  <option value="green">Green</option>
  <option value="blue">Blue</option></lily-select
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial selected value, applied after the option children have been moved in (so it can actually match one); also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<select>`.

## Keyboard

Tab to focus, Space/Enter to open, Arrow Up/Down to navigate, Escape to close, Home/End to jump, type-ahead — all native `<select>` behaviour, no JS needed.

## References

- `components/select/index.md` (canonical contract)
