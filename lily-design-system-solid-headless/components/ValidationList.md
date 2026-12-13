# ValidationList

A live-feedback list of input validation rules with pending, passed, and failed states. Inspired by the USWDS Validation component. Renders a `<ul>` with `aria-live="polite"` so that when child rule statuses change, screen readers announce the updated text. Each child is typically a ValidationListItem.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `label` — string, REQUIRED. aria-label for the list.
- `children` — JSX.Element, required. ValidationListItem children.
- `...restProps` — additional HTML attributes spread onto the `<ul>`.

## Usage

```tsx
<ValidationList label="Password requirements">
  <ValidationListItem status="passed">At least 8 characters</ValidationListItem>
  <ValidationListItem status="pending">Contains a number</ValidationListItem>
</ValidationList>
```

## Accessibility

- The native `<ul>` provides list semantics
- aria-label provides the accessible name
- aria-live="polite" announces status changes to screen readers

## Internationalization

- label is consumer-supplied for localized accessible names

## References

- USWDS Validation: https://designsystem.digital.gov/components/validation/
- WAI-ARIA aria-live: https://www.w3.org/TR/wai-aria-1.2/#aria-live
