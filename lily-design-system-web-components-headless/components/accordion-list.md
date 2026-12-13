# AccordionList

An ordered list of accordion sections within an AccordionNav: an `<ol>`, so screen readers announce how many sections there are and where each one is. The host builds the real `<ol>` and moves its children into it, so the consumer writes each section as an `<li class="accordion-list-item">` holding a `<details>` (the catalog has no custom element for the item: a host between `<ol>` and `<li>` would break the list).

- Element: `<lily-accordion-list>`

## Usage

From the Storybook story, `components/accordion-list.stories.ts`.

```html
<lily-accordion-list label="Questions"
  ><li class="accordion-list-item">
    <details>
      <summary>What is this?</summary>
      <p>A design system.</p>
    </details>
  </li>
  <li class="accordion-list-item">
    <details>
      <summary>Is it free?</summary>
      <p>Yes.</p>
    </details>
  </li></lily-accordion-list
>
```

## Attributes

- `label` — optional. Accessible name for the list, via aria-label. Only rendered when non-empty, matching the other catalogs' `label || undefined`.
- `...rest` — spread onto the `<ol>`.

## References

- `components/accordion-list/index.md` (canonical contract)
- HTML ol element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol
