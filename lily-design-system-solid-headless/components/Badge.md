# Badge

A static badge uses plain text. A nonblank label gives a static count `role="img"` and an accessible name, such as “3 unread messages”. Set `live` to announce changes through `role="status"`. A blank label leaves the visible text available.

## Props

- `live` (boolean, default `false`) enables polite announcements.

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

- `role="status"` when `live` is true
- aria-label provides additional context beyond the visible text
- data-type exposes variant for consumer styling (not for assistive tech)

## Internationalization

- All text comes through children prop and label prop
- No hardcoded strings

## References

- WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status
