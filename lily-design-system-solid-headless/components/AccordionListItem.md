# AccordionListItem

A single expandable section within an AccordionList, using the native HTML `<details>` element for built-in disclosure behavior, inside an `<li>`. The consumer provides a `<summary>` element (the clickable header) and content (the expandable body) as children. The open prop is two-way bindable via controlled, allowing parent components to programmatically control and observe the expanded state.

## Props

- `class` — string, optional. CSS class name.
- `open` — boolean, default false, bindable. Whether the item is expanded.
- `children` — JSX.Element, required. A `<summary>` and content elements.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

```tsx
<AccordionListItem>
  <summary>Header</summary>
  <p>Content</p>
</AccordionListItem>
```

```tsx
<AccordionListItem>
  <summary>What is React?</summary>
  <p>A compiler-based UI framework.</p>
</AccordionListItem>
```

```tsx
<AccordionListItem
  open={isOpen}
  onChange={setIsOpen}
>
  <summary>Details</summary>
  <p>Expanded content.</p>
</AccordionListItem>
```

## Keyboard

- Tab: Focus the summary element
- Enter / Space: Toggle open/close (browser native behavior)

## Accessibility

- Native `<details>` provides implicit disclosure widget semantics
- Browser automatically manages expanded/collapsed state announcement

## Internationalization

- No hardcoded text; all content comes through children

## References

- HTML details element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details
