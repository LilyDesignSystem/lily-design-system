# FiveStarRatingView

A read-only `<span role="img">` display of a five-star rating (0-5), containing 5 inner `<span aria-hidden="true">` star characters (filled or empty). Companion: five-star-rating-radio-group.

- Element: `<lily-five-star-rating-view>`

## Usage

From the Storybook story, `components/five-star-rating-view.stories.ts`.

```html
<lily-five-star-rating-view
  value="4"
  label="4 out of 5 stars"
></lily-five-star-rating-view>
```

## Attributes

- `value` — REQUIRED. Rating value (0-5), exposed via data-value on the outer span and used to compute each inner star's data-filled state.
- `label` — REQUIRED. Accessible description, via aria-label (e.g. "4 out of 5 stars").
- `...rest` — spread onto the outer `<span>`.

## References

- `components/five-star-rating-view/index.md` (canonical contract)
- WAI-ARIA img role: https://www.w3.org/WAI/ARIA/apd/roles/img/
