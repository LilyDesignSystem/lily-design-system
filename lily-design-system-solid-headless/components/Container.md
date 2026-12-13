# Container

A generic block-level content container. Renders a `<div>` with the `container` hook and no ARIA; use ContainerWithFixedWidth or ContainerWithFluidWidth when a width behaviour is wanted.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, optional. The content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<Container>…</Container>
```

```tsx
<Container>
  <p>Content</p>
</Container>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- No role or ARIA: a generic wrapper

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<div>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div
