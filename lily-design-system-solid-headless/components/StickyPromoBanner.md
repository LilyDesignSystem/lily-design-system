# StickyPromoBanner

A fixed-position promotional banner with an optional dismiss button. Renders an `<aside role="complementary">` pinned to the top or bottom of the viewport via inline `position: fixed`.

Inline styles are required for this component to provide its fundamental sticky behavior; consumers can override visual styling.

## Props

- `class` — string, optional. CSS class name appended to root.
- `label` — string, REQUIRED. aria-label for the aside region.
- `open` — boolean, default true. Whether the banner is visible (uses the native `hidden` attribute when false).
- `position` — "top" | "bottom", default "bottom". Sticky edge of the viewport (exposed as data-position).
- `dismissLabel` — string, REQUIRED. aria-label for the dismiss button.
- `onDismiss` — (event: MouseEvent) => void, optional. When provided, the dismiss button is rendered.
- `children` — JSX.Element, optional. Banner content.
- `...restProps` — additional HTML attributes spread onto the root.

## Usage

```tsx
<StickyPromoBanner
  label="Promotional banner"
  position="bottom"
  dismissLabel="Dismiss banner"
  onDismiss={() => setOpen(false)}
  open={open}
>
  <p>Subscribe to save 20%.</p>
</StickyPromoBanner>
```

## Accessibility

- `<aside role="complementary">` landmark with aria-label
- Dismiss button has its own aria-label

## Internationalization

- All user-facing strings are consumer-supplied
