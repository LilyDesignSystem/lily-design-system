# SliderButton

A "slide to confirm" button. The user moves an internal slider to 100% to activate the action; if they release before reaching the end, the slider snaps back to 0%. Keyboard users can use Arrow Right / Arrow Left to adjust the slider position and Enter to activate immediately (an accessibility fallback). The component is a single `<button>` with aria-valuenow exposing the current slider position percentage. The consumer styles the slider track and thumb in CSS — this component only models the state and events.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label describing the action.
- `step` — number, default 10. Percent step per Arrow press.
- `disabled` — boolean, default false.
- `onConfirm` — callback, optional. Called when the slider reaches 100%.
- `children` — JSX.Element, optional. Visible label content.
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Accessibility

- Implicit button role from `<button>`
- aria-label describes the confirmation action
- aria-valuenow / aria-valuemin / aria-valuemax expose the position
- role="slider" on the button so assistive tech announces it as one
