# AccordionList

AccordionList elements within an AccordionNav. Provides an optional accessible label for the list.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name for the list via aria-label.
- `children` — JSX.Element, required. AccordionListItem elements.
- `...restProps` — additional HTML attributes spread onto the `<ol>`.

## Usage

```tsx
<AccordionNav label="Questions">
  <AccordionList>
    <AccordionListItem>...</AccordionListItem>
  </AccordionList>
</AccordionNav>
```

```tsx
<AccordionNav label="My Nav">
  <AccordionList label="Questions">
    <AccordionListItem>
      <summary>What is this?</summary>
      <p>A design system.</p>
    </AccordionListItem>
  </AccordionList>
</AccordionNav>
```

## Keyboard

- None — passive container. Keyboard interactions are handled by AccordionListItem children.

## Accessibility

- An `<ol>`, so screen readers announce how many sections there are and where each one is; aria-label optionally names it

## Internationalization

- The label prop accepts any translated string
- No hardcoded text

## References

- HTML ol element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol
