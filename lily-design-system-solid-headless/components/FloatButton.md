# FloatButton

A floating action button anchored to a viewport corner. Inline `style` is `position: fixed` plus the corner offsets (1rem from each edge of the chosen corner). The corner is also exposed as `data-position` for consumer CSS hooks.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label (button has icon-only content).
- `position` — "top-left" | "top-right" | "bottom-left" | "bottom-right", default "bottom-right". Viewport corner anchor.
- `disabled` — boolean, default false.
- `type` — "button" | "submit" | "reset", default "button".
- `onClick` — (event: MouseEvent) => void, optional.
- `children` — JSX.Element, required. Icon content.
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Usage

```tsx
<FloatButton
  label="Scroll to top"
  position="bottom-right"
  onClick={onTop}
>
  <ArrowUp />
</FloatButton>
```

## Accessibility

- aria-label is REQUIRED (icon-only)
- implicit button role

## Internationalization

- The label prop is the only user-facing string and is consumer-supplied

## References

- Ant Design FloatButton: https://ant.design/components/float-button
