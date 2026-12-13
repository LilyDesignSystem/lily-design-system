# BreadcrumbListItem

A single step in a breadcrumb navigation trail. Renders as a semantic `<li>` element designed to be placed inside a BreadcrumbList component. Supports data-current to indicate the user's current location. Typically contains a link for ancestor pages, or plain text for the current page.

## Props

- `class` — string, optional. CSS class name.
- `current` — boolean, default false. Whether this item represents the current page.
- `children` — JSX.Element, required. Breadcrumb content, typically an `<a>` link or plain text.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

```tsx
<BreadcrumbListItem>
  <a href="/">Home</a>
</BreadcrumbListItem>
```

```tsx
<BreadcrumbListItem>
  <a href="/products">Products</a>
</BreadcrumbListItem>
```

```tsx
<BreadcrumbListItem current>About</BreadcrumbListItem>
```

## Keyboard

- None directly — keyboard interaction is handled by the contained links.

## Accessibility

- Implicit listitem role from the semantic `<li>` element
- data-current set when current is true, indicating the user's location

## Internationalization

- All text comes through children prop; no hardcoded strings

## References

- WAI-ARIA Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
