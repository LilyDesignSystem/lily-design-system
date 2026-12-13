# Pictogram

An icon-based component pairing an icon with a title and description in a centered or side layout. Renders a semantic `<figure>` with the icon in an aria-hidden wrapper and the heading/description inside a `<figcaption>`.

## Props

- `class` — string, optional. CSS class name appended to root.
- `layout` — "centered" | "side", default "centered". Icon position relative to content (exposed via data-layout).
- `heading` — string, optional. Title text (rendered as `<h3>`).
- `description` — string, optional. Body text (rendered as `<p>`).
- `icon` — JSX.Element, REQUIRED. The icon/illustration node.
- `label` — string, optional. aria-label override.
- `children` — JSX.Element, optional. Additional content (overrides description if provided).
- `...restProps` — additional HTML attributes spread onto the root.

## Usage

```tsx
<Pictogram
  icon={<MyIcon />}
  heading="Privacy"
  description="We respect your data."
/>
```

## Accessibility

- Uses a semantic `<figure>` with optional aria-label
- Icon wrapper is aria-hidden (decorative)
- Accessible name comes from heading or label

## Internationalization

- All user-facing strings are consumer-supplied
