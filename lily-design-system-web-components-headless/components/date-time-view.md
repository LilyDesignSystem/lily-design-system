# DateTimeView

A read-only display of a formatted date and time: a native `<time>` with its `datetime` attribute set to the consumer-supplied ISO 8601 value. The component performs no formatting or localization; display text falls back children → format → value.

- Element: `<lily-date-time-view>`

## Usage

From the Storybook story, `components/date-time-view.stories.ts`.

```html
<lily-date-time-view
  value="2026-04-27T09:00:00Z"
  format="27 April 2026, 09:00"
  label="Published"
></lily-date-time-view>
```

## Attributes

value — REQUIRED. ISO 8601 datetime string, becomes the `datetime` attribute. format — optional pre-formatted display text (used when there are no light-DOM children). label — optional aria-label override. ...rest — spread onto the `<time>`. A change to value, format, label or class is shown.

## References

- `components/date-time-view/index.md` (canonical contract)
- MDN time: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time
