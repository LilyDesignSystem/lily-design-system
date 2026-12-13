# Alert

A headless alert for displaying important messages to the user, such as warnings, errors, confirmations, or status updates. Renders a `<div>` with ARIA live region attributes so screen readers announce content automatically.

Supports severity types (info, success, warning, error) exposed via a data-type attribute for consumer CSS styling. An optional heading is rendered with `<strong>` emphasis without assuming a heading level.

## Props

- `class` — string, optional. CSS class name.
- `type` — "info" | "success" | "warning" | "error", default "info". Severity type exposed as data-type attribute.
- `heading` — string, optional. Heading text rendered as `<p>``<strong>`.
- `role` — "alert" | "status", default "alert". ARIA role: "alert" for assertive (immediate), "status" for polite.
- `live` — "assertive" | "polite" | "off", optional. Overrides the default aria-live value derived from the role.
- `children` — JSX.Element, required. The alert content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Alert>Message</Alert>
<Alert type="error" heading="Error">Details here.</Alert>
```

```tsx
<Alert>Something happened.</Alert>
```

```tsx
<Alert
  type="error"
  heading="Error"
>
  Something went wrong.
</Alert>
```

```tsx
<Alert
  type="success"
  heading="Saved"
>
  Your changes were saved.
</Alert>
```

```tsx
<Alert role="status">Loading complete.</Alert>
```

```tsx
<Alert
  type="warning"
  data-testid="warn-alert"
>
  Check your input.
</Alert>
```

## Keyboard

- None — alerts are passive announcements, not interactive.

## Accessibility

- role="alert" with aria-live="assertive" for immediate announcements
- role="status" with aria-live="polite" for less urgent messages
- aria-atomic="true" ensures the entire region is re-read on change
- data-type exposes severity for consumer styling (not for assistive tech)

## Internationalization

- All text comes through children prop and heading prop
- No hardcoded strings

## References

- WAI-ARIA Alert Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
- WAI-ARIA alert role: https://www.w3.org/TR/wai-aria-1.2/#alert
- WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status
