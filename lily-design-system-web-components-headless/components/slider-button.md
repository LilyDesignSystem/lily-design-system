# SliderButton

A native `<button role="slider">` that the user slides (or, via keyboard, nudges with arrow keys) to confirm an action. Renders a real `<button>` element (pattern 1); the consumer's light-DOM children become the button's visible label content.

- Element: `<lily-slider-button>`

## Usage

From the Storybook story, `components/slider-button.stories.ts`.

```html
<lily-slider-button label="Slide to confirm order">Slide to confirm</lily-slider-button>
```

## Attributes

- `label` — REQUIRED. Accessible name describing the confirmation action, via aria-label.
- `disabled` — presence-based boolean.

## Keyboard

ArrowRight/ArrowLeft nudge the slider position by 10; Enter activates immediately (accessibility fallback). Reaching 100 (by either path, or a native click) fires a bubbling, composed "lily-confirm" CustomEvent.

## References

- `components/slider-button/index.md` (canonical contract)
