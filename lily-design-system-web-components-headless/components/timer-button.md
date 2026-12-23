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
- `disabled` — prevents manual activation. The automatic countdown continues.

Exposes the remaining time as data-remaining-seconds so consumer CSS/JS can render a live countdown. A manual click activates immediately; reaching zero activates automatically. Either path fires a bubbling, composed "lily-activate" CustomEvent exactly once.

Removing the element pauses the timer. Reattaching it resumes the remaining time. Changing `duration` before activation starts a new countdown once connected. A missing, nonpositive or nonfinite duration leaves activation to the user. After either activation path fires, changing the duration cannot trigger a second event.

## References

- `components/timer-button/index.md` (canonical contract)
