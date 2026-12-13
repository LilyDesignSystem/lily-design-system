# Caption

A headless caption for providing supplementary text alongside images, videos, charts, or other media. Renders as a semantic `<figcaption>` element, which provides an implicit association with a parent `<figure>` element. Commonly used in galleries, product pages, data visualizations, and educational content.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. The caption text or content to display.
- `...restProps` — additional HTML attributes spread onto the `<figcaption>`.

## Usage

```tsx
<Caption>Photo of a sunset over the ocean.</Caption>
```

```tsx
<Caption id="chart-caption">Figure 1: Revenue growth over time.</Caption>
```

```tsx
<figure>
  <img
    src="sunset.jpg"
    alt="Sunset over the ocean"
  />
  <Caption>Photo taken at Malibu beach.</Caption>
</figure>
```

## Keyboard

- None — this component is a passive container for descriptive text.

## Accessibility

- Implicit semantics from `<figcaption>` — automatically associated with parent `<figure>`
- Can be referenced via id and aria-describedby from other elements

## Internationalization

- All text comes through children prop; no hardcoded strings

## References

- MDN figcaption: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figcaption
