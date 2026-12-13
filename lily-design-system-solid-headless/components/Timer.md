# Timer

A headless timer that renders a semantic `<time>` element with role="timer" for accessible countdown or elapsed time displays. It is not a live region (role="timer" is aria-live="off" by default): a value that changes every second would flood a screen reader. The consumer manages the actual timer logic (intervals, countdowns) and provides formatted display content through the children prop. Commonly used for session timeouts, countdowns, stopwatches, cooking timers, and exam time limits.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `children` — JSX.Element, required. Formatted timer display content.
- `...restProps` — additional HTML attributes spread onto the `<time>` (e.g. datetime="PT5M30S").

## Usage

```tsx
<Timer label="Countdown">05:30</Timer>
```

```tsx
<Timer
  label="Session timeout"
  datetime="PT5M30S"
>
  5:30
</Timer>
```

```tsx
<Timer label="Elapsed time">{formatted}</Timer>
```

## Keyboard

- None -- informational display, not interactive

## Accessibility

- role="timer" indicates countdown or elapsed time
- aria-label provides the accessible name for screen readers
- not live: a screen reader reads it when asked; announce milestones ("one minute left") in a separate status region
- Semantic `<time>` element supports machine-readable time data

## Internationalization

- The label prop externalizes the accessible label string
- The children prop allows localized time formatting

## References

- WAI-ARIA timer role: https://www.w3.org/TR/wai-aria-1.2/#timer
- HTML `<time>` element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time
- ISO 8601 Duration format: https://en.wikipedia.org/wiki/ISO_8601#Durations
