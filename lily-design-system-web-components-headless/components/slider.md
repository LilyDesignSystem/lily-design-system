# Slider

A real WAI-ARIA slider widget: a focusable `<div role="slider">` with aria-valuenow/min/max and arrow-key value adjustment. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

DELIBERATE DEVIATION FROM ITS OWN AGENTS.md AND THE CANONICAL svelte-headless SOURCE, PER EXPLICIT TASK INSTRUCTION (not an oversight): both describe Slider as a bare native `<input type="range">` — which is exactly what this catalog's own range-input.ts already is. Implementing Slider identically would make it a pointless restatement of RangeInput under a different tag name. This implementation instead builds the real APG slider pattern the component's own name and category promise, on the canonical `<div>` root its AGENTS.md's Metadata table specifies.

- Element: `<lily-slider>`

## Usage

From the Storybook story, `components/slider.stories.ts`.

```html
<lily-slider
  label="Volume"
  value="50"
  min="0"
  max="100"
  step="1"
></lily-slider>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — default 50.
- `min` — default 0.
- `max` — default 100.
- `step` — default 1.
- `disabled` — presence-based boolean.

## Keyboard

ArrowRight and ArrowUp increase the value by one step. ArrowLeft and ArrowDown decrease it by one step.
Horizontal arrows reverse in right-to-left text. PageUp and PageDown move ten steps. Home and End jump to the limits.
A keyboard change fires a bubbling, composed `lily-change` event with the new number in `detail.value`.
A key that leaves the value at its limit fires no change event.

## References

- `components/slider/index.md` (canonical contract)
- WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
