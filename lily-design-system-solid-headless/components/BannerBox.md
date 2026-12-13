# BannerBox

A headless layout component designed to be placed inside a Banner component. Renders a `<div>` that the consumer styles with flexbox horizontal layout (display: flex; flex-direction: row) to arrange banner content items side by side, such as a message and action buttons.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name via aria-label.
- `children` — JSX.Element, required. The banner box content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<BannerBox>content</BannerBox>
```

```tsx
<Banner>
  <BannerBox>
    <span>Important announcement</span>
    <button>Learn more</button>
  </BannerBox>
</Banner>
```

## Keyboard

- None (passive layout element)

## Accessibility

- No additional ARIA required; parent Banner provides landmark and aria-live
- Optional aria-label via label prop

## Internationalization

- All text comes through children; no hardcoded strings

## References

- CSS Flexbox: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout
