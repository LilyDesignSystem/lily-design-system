# AngleSliderRangeInput

A native `<input type="range">` for selecting an angle in degrees. aria-valuetext carries a human-readable angle (e.g. "90°"), recomputed live on every "input" event so it always matches what the slider thumb currently reports.

- Element: `<lily-angle-slider-range-input>`

## Usage

From the Storybook story, `components/angle-slider-range-input.stories.ts`.

```html
<lily-angle-slider-range-input
  label="Rotation"
  value="90"
></lily-angle-slider-range-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — default 0; also exposed as a live numeric `value` property that proxies to the inner `<input>`.
- `min`, `max`, `step` — default 0, 360, 1.
- `value-text-suffix` — default "°"; suffix appended to aria-valuetext.
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<input>` (name, id, …).

Use `form` to associate an external form and `name` to submit the angle.
Changing the owner preserves the current angle. A successful reset updates the accessible value text to match the native thumb.

## Keyboard

Arrow Right/Up increases, Arrow Left/Down decreases, Home/End jump to min/max — all native `<input type="range">` behaviour.

## References

- `components/angle-slider-range-input/index.md` (canonical contract)
- WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
