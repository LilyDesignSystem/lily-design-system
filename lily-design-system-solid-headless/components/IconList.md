# IconList

An ordered list (rendered as `<ul>`) of icon list item components. Each child should typically be an IconListItem with a leading icon slot and text. Inspired by the USWDS Icon list component.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `label` — string, optional. aria-label for the list.
- `children` — JSX.Element, required. IconListItem children.
- `...restProps` — additional HTML attributes spread onto the `<ul>`.

## Usage

```tsx
<IconList label="Benefits">
  <IconListItem icon={<Check />}>Easy to use</IconListItem>
</IconList>
```

## Accessibility

- The native `<ul>` provides list semantics
- aria-label provides an optional accessible name

## Internationalization

- All user-facing text is consumer-supplied via props

## References

- USWDS Icon list: https://designsystem.digital.gov/components/icon-list/
