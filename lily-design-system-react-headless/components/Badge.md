# Badge

A static badge uses plain text. A nonblank label gives a static count `role="img"` and an accessible name, such as “3 unread messages”. Set `live` to announce changes through `role="status"`. A blank label leaves the visible text available.

## Props

- `live` (boolean, default `false`) enables polite announcements.

- `type`: "default" | "info" | "success" | "warning" | "error" (default: "default") -- badge variant for semantic meaning
- `label`: string (optional) -- accessible label for screen readers
- `children`: ReactNode (required) -- badge content (text, number, etc.)
- `...restProps`: Any additional HTML attributes passed to the `<span>` element

## Usage

```tsx
<Badge>New</Badge>
<Badge label="3 unread messages">3</Badge>
<Badge type="warning">Alert</Badge>
```

## Keyboard Interactions

- None -- badges are informational, not interactive

## ARIA

- `role="status"` applies only when `live` is true.
- `aria-label` -- optional expanded context for screen readers beyond the visible text
