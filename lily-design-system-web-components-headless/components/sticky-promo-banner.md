# StickyPromoBanner

A native `<aside role="complementary">` fixed-position promotional banner with an optional dismiss button. Wraps a generated `<aside>` (pattern 1) since `<aside>` is a real element worth rendering for real.

- Element: `<lily-sticky-promo-banner>`

## Usage

From the Storybook story, `components/sticky-promo-banner.stories.ts`.

```html
<lily-sticky-promo-banner
  label="Promotion"
  position="bottom"
  dismissible
  dismiss-label="Dismiss promotion"
  >Save 20% this week only.</lily-sticky-promo-banner
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the aside landmark, via aria-label.
- `open` — "true" | "false", default true (absent = true). When "false", the rendered aside carries the `hidden` attribute.
- `position` — "top" | "bottom", default "bottom". Exposed as data-position; the consumer's own CSS supplies the actual `position: fixed; top: 0;`/`bottom: 0;` declaration keyed off that attribute — no inline style is set here (this catalog sanctions only two named inline-style exceptions, FloatButton and ThemeProvider, plus CSS custom properties; direct fixed-positioning styles are neither).
- `dismissible` — presence-based boolean; renders a dismiss button.
- `dismiss-label` — accessible name for the dismiss button, via aria-label.

Fires a bubbling, composed "lily-close" CustomEvent when dismissed, then sets `open="false"`.

## References

- `components/sticky-promo-banner/index.md` (canonical contract)
