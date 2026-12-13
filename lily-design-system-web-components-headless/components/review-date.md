# ReviewDate

A semantic `<time>` element pairing a machine-readable datetime with consumer-supplied human-readable display text. NOTE: its own AGENTS.md metadata says "HTML tag: `<span>`" but its "Key Behaviors" section, and the canonical svelte/react/vue-headless sources, all agree on a real `<time>` — followed here as the real contract.

- Element: `<lily-review-date>`

## Usage

From the Storybook story, `components/review-date.stories.ts`.

```html
<lily-review-date
  label="Next review"
  datetime="2025-06-15"
  >June 15, 2025</lily-review-date
>
```

## Attributes

- `label` — REQUIRED. Accessible label for screen readers, via aria-label.
- `datetime` — REQUIRED. ISO 8601 date/time string for machine readability.
- `...rest` — spread onto the `<time>`.

## References

- `components/review-date/index.md` (canonical contract)
- MDN `<time>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/time
- ISO 8601: https://en.wikipedia.org/wiki/ISO_8601
