# RangeInput

A native `<input type="range">` slider for selecting a numeric value within a range. Same shape as TextInput, plus min/max/step.

- Element: `<lily-range-input>`

## Usage

From the Storybook story, `components/range-input.stories.ts`.

```html
<lily-range-input label="Volume"></lily-range-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value, default "50"; also a live `value` property.
- `min` — default "0".
- `max` — default "100".
- `step` — default "1".
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<input>`.

## Keyboard

Left/Down decrease one step, Right/Up increase one step, Home jumps to min, End jumps to max, PageDown/PageUp use a browser-defined larger step — all native `<input type="range">` behaviour, no JS needed.

## References

- `components/range-input/index.md` (canonical contract)
- WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
