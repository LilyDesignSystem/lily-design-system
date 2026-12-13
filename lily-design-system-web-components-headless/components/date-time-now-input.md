# DateTimeNowInput

A `<div role="group">` wrapping a date input, a time input, and a "Now" button that sets both to the current local date and time. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName), and builds the three controls as its own children.

- Element: `<lily-date-time-now-input>`

## Usage

From the Storybook story, `components/date-time-now-input.stories.ts`.

```html
<lily-date-time-now-input
  label="Event time"
  date-label="Date"
  time-label="Time"
  now-label="Now"
></lily-date-time-now-input>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `date-label` — REQUIRED. Accessible name for the date input.
- `time-label` — REQUIRED. Accessible name for the time input.
- `now-label` — REQUIRED. Accessible name and visible text for the "Now" button.
- No defaults (no English from us): a missing label leaves its control
- unnamed. dateTimeNowInputLabels(pack) in
- @lilydesignsystem/web-components-locale-translations gives all three.
- `date-value` — bindable date string (YYYY-MM-DD); also a live `dateValue` property.
- `time-value` — bindable time string (HH:mm); also a live `timeValue` property.
- `required`, `disabled` — presence-based booleans, applied to both inputs (and, for disabled, the button too).

Fires a bubbling, composed "lily-change" CustomEvent<{ dateValue: string, timeValue: string }> when the "Now" button sets both values.

## References

- `components/date-time-now-input/index.md` (canonical contract)
- MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date
- MDN time input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time
