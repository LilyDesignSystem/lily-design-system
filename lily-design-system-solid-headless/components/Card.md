# Card

A headless card that groups related content in a `<div>`, which has role="group" when labelled. Supports a configurable heading level (h2-h6) for proper document outline, with an optional link wrapper on the heading. Commonly used for product listings, user profiles, article previews, and dashboard widgets.

## Props

- `class` — string, optional. CSS class name.
- `heading` — string, optional. Heading text for the card.
- `headingLevel` — 2 | 3 | 4 | 5 | 6, default 3. HTML heading level.
- `href` — string, optional. Makes the heading a link.
- `wholeCardLink` — boolean, default false. With href, marks the heading link data-lily-card-link, so the themes' "Whole-card link" section makes the whole card its target and draws the focus ring round the card.
- `label` — string, optional. Names the card, which then has role="group".
- `children` — JSX.Element, required. Card body content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<Card>
  <h3>Title</h3>
  <p>Content</p>
</Card>
```

```tsx
<Card
  heading="Product"
  href="/products/1"
>
  <p>Description</p>
</Card>
```

```tsx
<Card
  heading="Dashboard"
  headingLevel={2}
  label="Sales dashboard"
>
  <p>Revenue metrics</p>
</Card>
```

## Keyboard

- Tab: Focus the heading link when href is provided
- Enter: Activate the heading link (browser default)

## Accessibility

- A `<div>`, not an `<article>`: an article on every card in a list is noise. Pass role="article" for a stand-alone card
- Optional label names the card as role="group"; with no label the `<div>` is generic and unnamed
- Heading provides document outline structure at the specified level

## Internationalization

- All text comes through heading and children props; no hardcoded strings

## References

- WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group
