# ClampText

A headless text container that truncates content to a maximum number of visible lines. The full content remains in the DOM and accessible to screen readers; the visual line clamp is implemented by consumer CSS reading the data-lines attribute or the inline --clamp-text-lines custom property.

## Props

- `class` — string, optional. CSS class name.
- `lines` — number, default 2. Maximum number of visible lines.
- `label` — string, optional. aria-label for screen readers.
- `children` — JSX.Element, required. The text content to clamp.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<ClampText lines={3}>Long text content...</ClampText>
```

```tsx
<ClampText lines={2}>A long description that should be truncated to two visible lines.</ClampText>
```

```tsx
<ClampText
  lines={4}
  label="Product description"
>
  Detailed product description text...
</ClampText>
```

## Keyboard

- None — passive content container.

## Accessibility

- Full text content remains in the DOM (not visually hidden)
- Optional aria-label override via label prop
- data-lines attribute exposed for consumer CSS

## Internationalization

- All text supplied by consumer via children
- Optional label prop allows localized aria-label

## References

- CSS line-clamp: https://developer.mozilla.org/en-US/docs/Web/CSS/line-clamp
