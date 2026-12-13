# ContentsList

A headless ordered list for a table of contents. Renders a semantic `<ol>` element containing ContentsListItem children. Designed to be placed inside a ContentsNav component. The ordered list conveys the sequential nature of page sections to assistive technology.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. ContentsListItem components or `<li>` elements.
- `...restProps` — additional HTML attributes spread onto the `<ol>`.

## Usage

```tsx
<ContentsList>
  <ContentsListItem>
    <a href="#section">Section</a>
  </ContentsListItem>
</ContentsList>
```

```tsx
<ContentsNav label="On this page">
  <ContentsList>
    <ContentsListItem>
      <a href="#introduction">Introduction</a>
    </ContentsListItem>
    <ContentsListItem>
      <a href="#usage">Usage</a>
    </ContentsListItem>
  </ContentsList>
</ContentsNav>
```

## Keyboard

- None — passive list container; keyboard navigation handled by links within items

## Accessibility

- `<ol>` provides implicit list role conveying sequential section order

## Internationalization

- All content is provided by consumers through children; no hardcoded strings

## References

- MDN ol element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol
