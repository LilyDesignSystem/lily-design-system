# Dial

A circular dial or knob control for adjusting a numeric value within a defined range. Renders as a div with role="slider" and full keyboard navigation. Common use cases include volume controls, thermostats, and audio equipment settings in control panels and configuration interfaces.

With a step of `0.1`, three ArrowUp presses take `1.1` to `1.4`. Shift applies ten steps. At a limit, another press in the same direction leaves the value unchanged and sends no update.

## Props

- `class` — string, optional. CSS class name.
- `value` — number, default 0. Current dial value; bindable.
- `min` — number, default 0. Minimum allowed value.
- `max` — number, default 100. Maximum allowed value.
- `step` — number, default 1. Increment per key press.
- `label` — string, required. Accessible name for the dial.
- `disabled` — boolean, default false. Whether the dial is disabled.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Dial
  label="Volume"
  value={value}
  onChange={setValue}
  min={0}
  max={100}
/>
```

```tsx
<Dial
  label="Brightness"
  value={brightness}
  onChange={setBrightness}
  min={0}
  max={100}
  step={5}
/>
```

```tsx
<Dial
  label="Disabled control"
  value={30}
  disabled
/>
```

## Keyboard

- ArrowRight/ArrowUp: increase value by one step
- ArrowLeft/ArrowDown: decrease value by one step
- Shift+Arrow: increase/decrease value by 10 steps
- Right-to-left: ArrowLeft and ArrowRight swap; ArrowUp and ArrowDown do not
- Home: set value to minimum
- End: set value to maximum

## Accessibility

- role="slider" indicates a range input control
- aria-label provides the accessible name
- aria-valuenow, aria-valuemin, aria-valuemax communicate current range state
- aria-disabled="true" present only when disabled
- tabindex="0" when enabled, tabindex="-1" when disabled

## Internationalization

- The label prop accepts any string; consumers provide localized text

## References

- WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- WAI-ARIA slider role: https://www.w3.org/TR/wai-aria-1.2/#slider
