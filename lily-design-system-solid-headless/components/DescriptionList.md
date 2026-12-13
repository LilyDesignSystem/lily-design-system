# DescriptionList

A list of terms and their descriptions. Renders a `<dl>` with the `description-list` hook; items are DescriptionListItem.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accepted for API symmetry but not rendered by this component.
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

- aria-label comes from `label` when given (the Svelte port accepts but does not render it)

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<dl>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl
