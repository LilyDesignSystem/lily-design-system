# ValidationListItem

One validation rule in a ValidationList with a status of "pending", "passed", or "failed". The status is exposed via a data-status attribute for consumer styling and for assistive technology to detect via custom patterns. Inspired by the USWDS Validation component.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `status` — "pending" | "passed" | "failed", default "pending". Rule status.
- `label` — string, optional. aria-label override.
- `children` — JSX.Element, required. Rule text.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

```tsx
<ValidationListItem status="passed">At least 8 characters</ValidationListItem>
```

## Accessibility

- The native `<li>` provides list-item semantics
- data-status conveys state for consumer styling
- aria-label optionally overrides the accessible name

## Internationalization

- All user-facing text is consumer-supplied via children

## References

- USWDS Validation: https://designsystem.digital.gov/components/validation/
