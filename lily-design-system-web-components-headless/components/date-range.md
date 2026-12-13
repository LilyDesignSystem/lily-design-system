# DateRange

A display of a start and end date range: two native `<input type="date">` elements grouped together.

Renders a real `<fieldset>` (as every sibling catalog does), whose native group semantics name the pair via aria-label; each input has the `date-input` class and its own accessible name.

- Element: `<lily-date-range>`

## Usage

From the Storybook story, `components/date-range.stories.ts`.

```html
<lily-date-range
  label="Trip dates"
  start-label="Departure"
  end-label="Return"
  start="2026-06-01"
  end="2026-06-10"
></lily-date-range>
```

## Attributes

- `label` — REQUIRED. Accessible group name, via aria-label on the fieldset.
- `start-label` — REQUIRED. Accessible name for the start date input.
- `end-label` — REQUIRED. Accessible name for the end date input.
- `start` — bindable start date value (YYYY-MM-DD); also a live `start` property.
- `end` — bindable end date value (YYYY-MM-DD); also a live `end` property.
- `...rest` — spread onto the generated `<fieldset>`.

## References

- `components/date-range/index.md` (canonical contract)
- MDN input type="date": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date
- MDN fieldset element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/fieldset
