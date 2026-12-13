# ContainerWithFluidWidth

A headless full-width content wrapper that fills its parent's inline size and applies a configurable horizontal padding. The padding value is set inline and also exposed via a data-padding-inline attribute for consumer CSS hooks.

## Props

- `class` — string, optional. CSS class name.
- `paddingInline` — string, default "1rem". Horizontal padding CSS value.
- `children` — JSX.Element, required. Content to display inside the container.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<ContainerWithFluidWidth paddingInline="2rem">…</ContainerWithFluidWidth>
```

```tsx
<ContainerWithFluidWidth>
  <p>Default 1rem horizontal padding.</p>
</ContainerWithFluidWidth>
```

```tsx
<ContainerWithFluidWidth paddingInline="clamp(1rem, 4vw, 3rem)">
  <main>Responsive padding.</main>
</ContainerWithFluidWidth>
```

## Keyboard

- None — layout container.

## Accessibility

- Purely structural; no ARIA role

## Internationalization

- No user-facing strings

## References

- CSS padding-inline: https://developer.mozilla.org/en-US/docs/Web/CSS/padding-inline
