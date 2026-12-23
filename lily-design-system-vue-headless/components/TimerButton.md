# TimerButton

A button that auto-activates after a configurable countdown. The user can click it at any time to act immediately, or let the countdown reach zero to trigger the same action automatically. Useful for "auto-confirm in 5 seconds" or "session continuing in 30 seconds" flows.

## Props

- `label`: string (required) -- accessible label describing the action
- `duration`: number (required) -- countdown duration in seconds
- `disabled`: boolean (default false) -- when true, the timer does not start and the button does not respond to clicks
- default slot — button content

## Countdown behavior

A disabled fieldset stops the countdown and blocks manual activation. Enabling the fieldset starts a full countdown if the button has yet to fire. A button in the first legend follows the native fieldset exception.

Each mounted button activates once. A click, Enter or Space completes the action immediately and cancels the countdown. An update to the action callback keeps the original deadline.

Disabling the button stops the timer. Enabling it again or changing the duration starts the full duration, unless the action already ran. Mount a new button for another action. A zero duration activates on the next timer task. A negative or non-finite duration leaves manual activation available without scheduling an action.

The button exposes whole seconds left in `data-remaining-seconds`, rounded up. The attribute reaches zero on activation. Supply the visible content and a matching accessible label. The `live` and `atomic` props control announcements of changes to the content. Give people a way to cancel or extend timed actions.

## Emits

- `click` — fired once when the button activates, manually or via timer

## Usage

```vue
<TimerButton
  label="Continue now or automatically after 10 seconds"
  :duration="10"
  @click="handleContinue"
>
  Continue
</TimerButton>
```

## References

- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
