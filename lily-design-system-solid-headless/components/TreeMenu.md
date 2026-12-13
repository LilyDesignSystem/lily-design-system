# TreeMenu

A hierarchical tree menu with expandable branches.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label via aria-label.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- role='tree' on the wrapper
- aria-label exposes a screen-reader name when label is provided

## References

- HTML div element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div
