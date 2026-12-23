# Dial

A rotary dial control for selecting a numeric value within a range. No native dial element exists, so this renders a `<div role="slider">`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. The consumer draws the actual dial visualization; this component owns only the ARIA slider semantics, keyboard behaviour, and the live value state.

- Element: `<lily-dial>`

With a step of `0.1`, three ArrowUp presses take `1.1` to `1.4`. Shift applies ten steps. At a limit, another press in the same direction leaves the value unchanged and sends no update.

## Usage

From the Storybook story, `components/dial.stories.ts`.

```html
<lily-dial
  label="Volume"
  value="50"
  min="0"
  max="100"
  step="1"
></lily-dial>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value, default 0. Also a live `value` property.
- `min` — default 0.
- `max` — default 100.
- `step` — default 1. Increment per key press (Shift multiplies by 10).
- `disabled` — presence-based boolean; sets tabindex="-1" and aria-disabled="true" (omitted, not "false", when not disabled).

Fires a bubbling, composed "lily-change" CustomEvent<{ value: number }> whenever the value changes by keyboard interaction.

## Keyboard

- ArrowRight/ArrowUp — increase value by one step (Shift: 10 steps)
- ArrowLeft/ArrowDown — decrease value by one step (Shift: 10 steps)
- Right-to-left swaps ArrowLeft and ArrowRight; ArrowUp and ArrowDown do not
- `Home` — set value to min
- `End` — set value to max

## References

- `components/dial/index.md` (canonical contract)
- WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- WAI-ARIA slider role: https://www.w3.org/TR/wai-aria-1.2/#slider
