# IconListItem

One item in an IconList with an optional leading icon slot and required text content. The icon is supplied via the `icon` JSX.Element prop (NOT children). The `children` prop is the textual content of the item. The icon span is decorative and uses aria-hidden so the accessible content is the text.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `icon` — JSX.Element, optional. Leading icon content.
- `children` — JSX.Element, required. Text content of the item.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

```tsx
<IconListItem icon={<Check />}>Saves time</IconListItem>
```

## Accessibility

- The native `<li>` provides list-item semantics
- The icon span has aria-hidden="true" (decorative)
- The accessible content is the text (children)

## Internationalization

- All user-facing text is consumer-supplied via children

## References

- USWDS Icon list: https://designsystem.digital.gov/components/icon-list/
