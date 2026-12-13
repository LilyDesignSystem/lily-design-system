# Badge

A headless inline badge for displaying status indicators, counts, or short labels. Renders as a `<span role="status">` with aria-label and data-type for consumer styling. Commonly used for notification counts, "New" labels, status pills, and category tags.

## Props

- `class` — string, optional. CSS class name.
- `type` — "default" | "info" | "success" | "warning" | "error", default "default". Semantic variant exposed as data-type.
- `label` — string, optional. Accessible label for screen readers when badge text alone is insufficient (e.g., "3 unread messages").
- `children` — JSX.Element, required. The badge content (text, number, etc.).
- `...restProps` — additional HTML attributes spread onto `<span>`.

## Usage

```tsx
<Badge>New</Badge>
<Badge label="3 unread messages">3</Badge>
```

```tsx
<Badge>New</Badge>
```

```tsx
<Badge label="3 unread messages">3</Badge>
```

```tsx
<Badge type="warning">Alert</Badge>
```

```tsx
<Badge
  type="error"
  data-testid="error-badge"
>
  Failed
</Badge>
```

## Keyboard

- None — badges are display-only, not interactive.

## Accessibility

- role="status" for live region semantics (screen readers announce changes)
- aria-label provides additional context beyond the visible text
- data-type exposes variant for consumer styling (not for assistive tech)

## Internationalization

- All text comes through children prop and label prop
- No hardcoded strings

## References

- WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status
