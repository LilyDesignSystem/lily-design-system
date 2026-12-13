# Kbd

An inline element for keyboard shortcuts and key combinations.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Spoken form, read instead of the visible key.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<kbd>`.

## Accessibility

- native `<kbd>` semantics
- hidden text comes from `label` when given

## References

- HTML kbd element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/kbd
