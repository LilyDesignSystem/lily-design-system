# Banner

A headless banner for displaying prominent messages at the top or bottom of an interface. Renders as a `<div role="region">` with aria-live="polite" and data-type for consumer styling. Supports optional dismiss functionality with a close button. Commonly used for site announcements, cookie notices, session warnings, and maintenance alerts.

## Props

- `class` — string, optional. CSS class name.
- `live` — "polite" | "assertive" | "off", default "polite". Rendered as aria-live; "assertive" interrupts.
- `label` — string, optional. Accessible name for the region, via aria-label; a region with no name is not a landmark.
- `type` — "info" | "success" | "warning" | "error", default "info". Semantic variant exposed as data-type.
- `dismissible` — boolean, default false. Whether the banner can be dismissed.
- `onClose` — () => void, optional. Callback when the banner is dismissed.
- `closeLabel` — string, optional. Accessible label for the dismiss button (e.g., "Close banner" or "Dismiss").
- `children` — JSX.Element, required. The banner content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Banner>Message</Banner>
<Banner dismissible closeLabel="Close" onClose={handler}>Message</Banner>
```

```tsx
<Banner>Important announcement here.</Banner>
```

```tsx
<Banner
  type="warning"
  dismissible
  closeLabel="Dismiss"
  onClose={handleDismiss}
>
  Your session will expire soon.
</Banner>
```

```tsx
<Banner
  type="error"
  data-testid="error-banner"
>
  Service unavailable. Please try again later.
</Banner>
```

## Keyboard

- Tab: Focus the dismiss button (when dismissible)
- Enter / Space: Activate the dismiss button

## Accessibility

- role="region" for landmark identification, named by the `label` prop
- aria-live="polite" for announcing content changes
- Dismiss button has aria-label from closeLabel prop
- data-type exposes variant for consumer styling

## Internationalization

- All text comes through children prop and closeLabel prop
- No hardcoded strings; consumer provides dismiss button label

## References

- WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region
