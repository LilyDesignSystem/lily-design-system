# DialGroup

A labelled group container for one or more Dial components. Renders a `<div role="group">` with the kebab class so screen readers announce the dials as a related set.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for the group.
- `children` — JSX.Element, required. Dial components.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- role="group" + aria-label labels the dial group

## References

- WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group
