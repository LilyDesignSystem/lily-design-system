# TimerButton

A button that auto-activates after a configurable countdown. Useful for "auto-confirm in 5 seconds" or "session continuing in 30 seconds" flows where the user can click to act immediately or let the timer expire to act for them. The component announces the countdown via an aria-live="polite" region and exposes the remaining seconds via the `remainingSeconds` value passed back to the consumer's render callback.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label describing the action.
- `duration` — number, required. Countdown duration in seconds.
- `onClick` — callback, optional. Called when the button activates, either manually or when the countdown reaches zero.
- `disabled` — boolean, default false.
- `children` — JSX.Element, required. Button content; receives a render prop or static content.
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Accessibility

- Native `<button>` semantics
- aria-label describes the action
- aria-live="polite" announces countdown updates without interruption
