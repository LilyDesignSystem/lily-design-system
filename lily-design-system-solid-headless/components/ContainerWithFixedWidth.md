# ContainerWithFixedWidth

A headless centered content wrapper that constrains its children to a fixed maximum width. Centers itself horizontally within its parent using margin-inline: auto. The maximum width is applied via inline style and also exposed via a data-max-width attribute for consumer CSS hooks.

## Props

- `class` — string, optional. CSS class name.
- `maxWidth` — string, default "1200px". Max width CSS value.
- `children` — JSX.Element, required. Content to display inside the container.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<ContainerWithFixedWidth maxWidth="960px">…</ContainerWithFixedWidth>
```

```tsx
<ContainerWithFixedWidth>
  <p>Default 1200px max width.</p>
</ContainerWithFixedWidth>
```

```tsx
<ContainerWithFixedWidth maxWidth="64rem">
  <article>Article content</article>
</ContainerWithFixedWidth>
```

## Keyboard

- None — layout container.

## Accessibility

- Purely structural; no ARIA role
- Content within preserves its own accessibility semantics

## Internationalization

- No user-facing strings

## References

- CSS max-width: https://developer.mozilla.org/en-US/docs/Web/CSS/max-width
