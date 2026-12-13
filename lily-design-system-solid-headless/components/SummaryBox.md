# SummaryBox

A boxed callout that highlights key takeaways or next steps from a longer page. Inspired by the USWDS Summary box component. Renders an `<aside>` (complementary landmark) with a required heading and a body region for children. The aria-label defaults to the heading text but can be overridden.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `heading` — string, REQUIRED. Box heading.
- `label` — string, optional. aria-label override (defaults to heading).
- `children` — JSX.Element, required. Body content.
- `...restProps` — additional HTML attributes spread onto the `<aside>`.

## Usage

```tsx
<SummaryBox heading="Key takeaways">
  <ul>
    <li>Plain language wins</li>
  </ul>
</SummaryBox>
```

## Accessibility

- `<aside>` is a complementary landmark
- aria-label provides the accessible name (defaults to heading)

## Internationalization

- heading and label are consumer-supplied for localized text

## References

- USWDS Summary box: https://designsystem.digital.gov/components/summary-box/
