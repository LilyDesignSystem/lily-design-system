# TimerButton

A button that auto-activates after a configurable countdown. The user can click it at any time to act immediately, or let the countdown reach zero to trigger the same action automatically. Useful for "auto-confirm in 5 seconds" or "session continuing in 30 seconds" flows.

## Props

- `className`: string (optional) -- CSS class appended to `timer-button`
- `label`: string (required) -- accessible label describing the action
- `duration`: number (required) -- countdown duration in seconds
- `onClick`: () => void (optional) -- called once when the button activates, manually or via timer
- Use `aria-disabled="true"` to keep the button focusable while suspending both activation paths. Enabling it starts the countdown again.
- `disabled`: boolean (default false) -- when true, the timer does not start and the button does not respond to clicks
- `children`: ReactNode (required) -- button content
- `...restProps`: unknown -- additional attributes spread onto the `<button>`

## Countdown behavior

Each mounted button activates once. A click, Enter or Space completes the action immediately and cancels the countdown. An update to the action callback keeps the original deadline.

Disabling the button or its enclosing fieldset stops the timer. Cancelling a click leaves the original deadline in place. Enabling it again or changing the duration starts the full duration, unless the action already ran. Mount a new button for another action. A zero duration activates on the next timer task. A negative or non-finite duration leaves manual activation available without scheduling an action.

The button exposes whole seconds left in `data-remaining-seconds`, rounded up. The attribute reaches zero on activation. Supply the visible content and a matching accessible label. The `live` and `atomic` props control announcements of changes to the content. Give people a way to cancel or extend timed actions.

## Usage

```tsx
<TimerButton
  label="Continue now or automatically after 10 seconds"
  duration={10}
  onClick={handleContinue}
>
  Continue
</TimerButton>
```

## References

- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
