# FiveFaceRatingView

A read-only `<span role="img">` display of a five-face satisfaction rating (1-5), showing the face label text derived from `value` and an optional `labels` array. Companion: five-face-rating-radio-group.

- Element: `<lily-five-face-rating-view>`

## Usage

From the Storybook story, `components/five-face-rating-view.stories.ts`.

```html
<lily-five-face-rating-view
  value="4"
  label="Patient satisfaction: Good"
></lily-five-face-rating-view>
```

## Attributes

- `value` — REQUIRED. Rating value (1-5) to display, exposed via data-value and used to look up the displayed face label.
- `label` — REQUIRED. Accessible description, via aria-label.
- `labels` — optional JSON-encoded array of 5 strings; default ["1", "2", "3", "4", "5"] — the numbers, not English words, which are the consumer's to supply (e.g. ["Very bad", …, "Very good"]).
- `...rest` — spread onto the `<span>`.

## References

- `components/five-face-rating-view/index.md` (canonical contract)
- WAI-ARIA img role: https://www.w3.org/WAI/ARIA/apd/roles/img/
