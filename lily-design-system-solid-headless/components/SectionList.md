# SectionList

A list of sections. Renders a `<ul>` with the `section-list` hook; items are SectionListItem.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accepted for API symmetry but not rendered by this component.
- `children` — JSX.Element, required. The SectionListItem children.
- `...restProps` — additional HTML attributes spread onto the root `<ul>`.

## Usage

```tsx
<SectionList>…</SectionList>
```

```tsx
<SectionList>
  <SectionListItem>
    <a href="#one">One</a>
  </SectionListItem>
</SectionList>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- aria-label comes from `label` when given (the Svelte port accepts but does not render it)

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<ul>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul
