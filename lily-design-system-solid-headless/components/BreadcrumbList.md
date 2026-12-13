# BreadcrumbList

An ordered list that contains BreadcrumbListItem children, representing the hierarchical trail in a breadcrumb navigation. Renders a semantic `<ol>` element to convey the ordered relationship of pages. Must be placed inside a BreadcrumbNav container.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. BreadcrumbListItem elements.
- `...restProps` — additional HTML attributes spread onto the `<ol>`.

## Usage

```tsx
<BreadcrumbList>
  <BreadcrumbListItem>...</BreadcrumbListItem>
</BreadcrumbList>
```

```tsx
<BreadcrumbNav label="Breadcrumb">
  <BreadcrumbList>
    <BreadcrumbListItem>
      <a href="/">Home</a>
    </BreadcrumbListItem>
    <BreadcrumbListItem>
      <a href="/products">Products</a>
    </BreadcrumbListItem>
    <BreadcrumbListItem current>Widget</BreadcrumbListItem>
  </BreadcrumbList>
</BreadcrumbNav>
```

## Keyboard

- None — passive container. Keyboard interactions are handled by links within BreadcrumbListItem children.

## Accessibility

- `<ol>` conveys the ordered hierarchical relationship of the trail
- Implicit list role allows screen readers to announce item count

## Internationalization

- No user-facing strings; all content comes through children
- Separator characters (e.g. "/" or ">") should be added by the consumer

## References

- WAI-ARIA Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
