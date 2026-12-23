# SliderButton

Drag from the first tenth of the button and release in the last tenth to confirm. The direction follows the track, including right-to-left layouts. Leaving the track at release, losing capture or moving focus away cancels the gesture. Style the track and thumb using `aria-valuenow`.

Each arrow press moves one step. Up and the forward arrow advance. Home or Escape cancels partial progress. End, Enter or Space confirms immediately. Holding a key cannot repeat a confirmation. Provide a separate way to confirm without dragging or using a keyboard.

Use `onConfirm` for the action. A click may follow an incomplete drag. Calling `preventDefault()` from `onPointerUp` or `onKeyDown` cancels the confirmation.

## Props

- `className`: string (optional) -- CSS class appended to `slider-button`
- `label`: string (required) -- accessible label describing the confirmation action
- `step`: number (default `10`) -- percent step per Arrow Right / Arrow Left press
- `disabled`: boolean (default false) -- cancels an active gesture and blocks confirmation, as does `aria-disabled="true"`
- `onConfirm`: () => void (optional) -- called after a completed drag or keyboard confirmation
- `children`: ReactNode (optional) -- visible label content
- `...restProps`: unknown -- additional attributes spread onto the `<button>`

## Accessibility

- `role="slider"` so assistive tech announces the position
- `aria-valuenow` / `aria-valuemin` / `aria-valuemax` expose the percent
- `aria-label` provides the accessible name

## Usage

```tsx
<SliderButton
  label="Slide to confirm payment"
  onConfirm={submitPayment}
>
  Slide to confirm
</SliderButton>
```

## References

- WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
