# DurationView

`<lily-duration-view>`: a length of time in the consumer's words, in a `<time>` whose datetime is the ISO 8601 duration (tasks.md P29-T6). Renders a light-DOM `<time class="duration-view">`. Attributes: value (the words), duration (ISO 8601 -> datetime; a negative one adds data-negative, and years or months give no datetime), label (hidden text). A change to any of them, or to class, is shown.

- Element: `<lily-duration-view>`

## Usage

From the Storybook story, `components/duration-view.stories.ts`.

```html
<lily-duration-view
  value="3 days 4 hours"
  duration="P3DT4H"
></lily-duration-view>
```
