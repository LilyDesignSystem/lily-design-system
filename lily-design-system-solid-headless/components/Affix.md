# Affix

A wrapper that pins its content to a viewport position while the page scrolls. Uses CSS `position: sticky` as the headless behavior. Either `offsetTop` or `offsetBottom` can be supplied (defaults to top: 0 if neither is given). The values are also exposed as `data-offset-top` and `data-offset-bottom` for consumer CSS hooks.

## Props

- `class` — string, optional. CSS class name.
- `offsetTop` — number (px), optional. Distance from top edge when affixed.
- `offsetBottom` — number (px), optional. Distance from bottom edge when affixed.
- `children` — JSX.Element, required. The pinned content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Affix offsetTop={16}>
  <nav>…</nav>
</Affix>
```

```tsx
<Affix offsetTop={0}>
  <header>Sticky header</header>
</Affix>
```

```tsx
<Affix offsetBottom={16}>
  <button>Back to top</button>
</Affix>
```

## Accessibility

- Purely structural; does not add ARIA semantics.

## Internationalization

- No user-facing strings.

## References

- Ant Design Affix: https://ant.design/components/affix
- MDN position: sticky: https://developer.mozilla.org/en-US/docs/Web/CSS/position#sticky_positioning
