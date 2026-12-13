# Card

A `<div>` grouping one card's content (role="group" when labelled), with an optional heading (levels 2–6) that becomes a link when `href` is supplied.

- Element: `<lily-card>`

## Usage

From the Storybook story, `components/card.stories.ts`.

```html
<lily-card
  heading="Title"
  href="/item/1"
  >Body content.</lily-card
>
```

## Attributes

- `heading` — optional heading text.
- `heading-level` — "2" | "3" | "4" | "5" | "6", default "3".
- `href` — optional; wraps the heading text in an `<a>`.
- `whole-card-link` — boolean attribute; with href, marks the heading link data-lily-card-link, so the themes make the whole card its target.
- `label` — optional; names the card, which then has role="group".

## References

- `components/card/index.md` (canonical contract)
