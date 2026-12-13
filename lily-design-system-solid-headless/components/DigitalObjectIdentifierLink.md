# DigitalObjectIdentifierLink

A permanent hyperlink for a Digital Object Identifier (DOI) to an electronic source. Renders as a semantic `<a>` element with optional aria-label override for descriptive screen reader text.

## Props

- `class` — string, optional. CSS class name.
- `href` — string, required. The URL to navigate to.
- `label` — string, optional. Accessible label override via aria-label.
- `children` — JSX.Element, required. The link content.
- `...restProps` — additional HTML attributes spread onto `<a>`.

## Keyboard

- Tab: Focus the link (native browser behavior)
- Enter: Activate the link (native browser behavior)

## Accessibility

- Implicit link role from the `<a>` element
- aria-label provides a screen-reader override when the visible text is brief

## References

- HTML a element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a
