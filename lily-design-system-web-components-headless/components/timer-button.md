# TimerButton

A native `<button>` with a countdown timer that automatically activates when it reaches zero. Renders a real `<button>` element (pattern 1); the consumer's light-DOM children become the button's visible label content.

- Element: `<lily-timer-button>`

## Usage

From the Storybook story, `components/timer-button.stories.ts`.

```html
<lily-timer-button
  label="Continue"
  duration="10"
  >Continue</lily-timer-button
>
```

## Attributes

- `label` — REQUIRED. Accessible name describing the action, via aria-label.
- `duration` — REQUIRED. Countdown duration in seconds.
- `disabled` — presence-based boolean.

Exposes the remaining time as data-remaining-seconds so consumer CSS/JS can render a live countdown. A manual click activates immediately; reaching zero activates automatically. Either path fires a bubbling, composed "lily-activate" CustomEvent exactly once.

## References

- `components/timer-button/index.md` (canonical contract)
