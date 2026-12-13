# CodeBlock

A block of formatted code with optional line numbers and line highlighting.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Names the block, which becomes role="region".
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<pre>`.

## Accessibility

- native `<pre>` semantics
- role="region" and aria-label come from `label` when given

## References

- HTML pre element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/pre
