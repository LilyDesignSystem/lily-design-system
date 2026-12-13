# CollectionList

A compact list of multiple related items such as articles, events, or resources. Renders an unordered list (`<ul>`) so the children are exposed with native list semantics. Each child should be a CollectionListItem. The optional label provides an accessible name for the list when needed.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `label` — string, optional. aria-label for the list.
- `children` — JSX.Element, required. CollectionListItem children.
- `...restProps` — additional HTML attributes spread onto the `<ul>`.

## Usage

```tsx
<CollectionList label="Recent articles">
  <CollectionListItem heading="Article one" />
  <CollectionListItem heading="Article two" />
</CollectionList>
```

## Accessibility

- The native `<ul>` provides list semantics
- aria-label provides an optional accessible name

## Internationalization

- All user-facing text is consumer-supplied via the label prop

## References

- USWDS Collection: https://designsystem.digital.gov/components/collection/
