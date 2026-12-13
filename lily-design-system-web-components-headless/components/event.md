# Event

An event card holding event-related information: an `<article>` for self-contained semantics, with consumer-supplied slots for title, date, time, location, and description.

- Element: `<lily-event>`

## Usage

From the Storybook story, `components/event.stories.ts`.

```html
<lily-event label="Team meetup"
  ><h2>Team meetup</h2>
  <time datetime="2026-09-10">10 September 2026</time>
  <p>Community centre, main hall.</p></lily-event
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<article>`.

## References

- `components/event/index.md` (canonical contract)
