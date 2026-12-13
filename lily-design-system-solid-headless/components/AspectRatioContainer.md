# AspectRatioContainer

A headless layout container that maintains a specific width-to-height aspect ratio for its content. Sets CSS aspect-ratio-container via a style attribute and exposes a data-aspect-ratio-container attribute for consumer styling hooks. Useful for responsive images, videos, cards, and any content that must maintain consistent proportions across screen sizes.

## Props

- `class` — string, optional. CSS class name.
- `ratio` — number, default 1. Aspect ratio as width/height. Common values: 16/9, 4/3, 1 (square), 21/9 (ultrawide).
- `children` — JSX.Element, required. Content to display inside the container.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<AspectRatioContainer ratio={16 / 9}>content</AspectRatioContainer>
```

```tsx
<AspectRatioContainer ratio={16 / 9}>
  <video src="video.mp4"></video>
</AspectRatioContainer>
```

```tsx
<AspectRatioContainer ratio={1}>
  <img
    src="avatar.jpg"
    alt="User avatar"
  />
</AspectRatioContainer>
```

```tsx
<AspectRatioContainer
  ratio={4 / 3}
  data-testid="card-frame"
>
  <p>Card content</p>
</AspectRatioContainer>
```

## Keyboard

- None — this is a layout utility, not an interactive element.

## Accessibility

- No specific ARIA role needed; this is a layout utility
- Content within maintains its own accessibility semantics
- data-aspect-ratio-container attribute exposed for consumer CSS queries

## Internationalization

- No user-facing strings

## References

- CSS aspect-ratio-container: https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio-container
