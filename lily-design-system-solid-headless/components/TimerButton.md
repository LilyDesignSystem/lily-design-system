# TimerButton

A button with a countdown. Supply the action in `onClick` and the countdown length in seconds in `duration`.

## Usage

```tsx
<TimerButton
  label="Continue"
  duration={10}
  onClick={handleContinue}
>
  Continue
</TimerButton>
```

## Countdown behavior

A disabled fieldset stops the countdown and blocks manual activation. Enabling the fieldset starts a full countdown if the button has yet to fire. A button in the first legend follows the native fieldset exception.

Each mounted button activates once. A click, Enter or Space completes the action immediately and cancels the countdown. An update to the action callback keeps the original deadline.

Disabling the button stops the timer. Enabling it again or changing the duration starts the full duration, unless the action already ran. Mount a new button for another action. A zero duration activates on the next timer task. A negative or non-finite duration leaves manual activation available without scheduling an action.

The button exposes whole seconds left in `data-remaining-seconds`, rounded up. The attribute reaches zero on activation. Supply the visible content and a matching accessible label. The `live` and `atomic` props control announcements of changes to the content. Give people a way to cancel or extend timed actions.
