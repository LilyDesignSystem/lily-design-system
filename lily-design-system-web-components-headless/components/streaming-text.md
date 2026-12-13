# StreamingText

A polite live region for text that grows over time. While `streaming` is true the region is marked busy (`aria-busy="true"`, `data-streaming="true"`) so assistive technology waits instead of announcing every chunk; when it flips to false the finished text is announced once (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`). The component never splits, times, reveals or animates the text: the consumer appends chunks to the children, and owns any caret or reduced-motion CSS.

- Element: `<lily-streaming-text>`

## Usage

From the Storybook story, `components/streaming-text.stories.ts`.

```html
<lily-streaming-text label="StreamingText">Partial answer so far</lily-streaming-text>
```

## Attributes

- `label` — optional. Accessible name of the status region, via aria-label.
- `streaming` — boolean attribute. While present the region is busy (aria-busy="true", data-streaming="true"). Adding or removing it later updates the region, so a consumer can end the stream by removing it.
- Other attributes (id, data-_, aria-_) are passed through to the `<div>`.

The host's children (the text so far) are moved into the `<div>`; the consumer appends later chunks to that `<div>` (or replaces its text).

## References

- `components/streaming-text/index.md` (canonical contract)
