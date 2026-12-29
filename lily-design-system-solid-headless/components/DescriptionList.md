# DescriptionList

A list of terms and their descriptions. Renders a `<dl>` with the `description-list` hook; items are DescriptionListItem.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name for the list, via aria-label.
- `children` — JSX.Element, required. The DescriptionListItem children.
- `...restProps` — additional HTML attributes spread onto the root `<dl>`.

## Usage

```tsx
<DescriptionList>…</DescriptionList>
```

```tsx
<DescriptionList>
  <DescriptionListItem>
    <dt>Term</dt>
    <dd>Description</dd>
  </DescriptionListItem>
</DescriptionList>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- aria-label comes from `label` when given

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<dl>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl
