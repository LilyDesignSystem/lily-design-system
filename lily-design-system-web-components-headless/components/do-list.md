# DoList

A list of recommended actions or best practices, paired with DontList to form do/don't guidance patterns.

- Element: `<lily-do-list>`

## Usage

From the Storybook story, `components/do-list.stories.ts`.

```html
<lily-do-list
  ><li>Write clear labels</li>
  <li>Use semantic HTML</li></lily-do-list
>
```

## Attributes

- `label` — required. Accessible name, via aria-label.
- `...rest` — spread onto the `<ul>`.

## References

- `components/do-list/index.md` (canonical contract)
- MDN ul element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul
- WAI list role: https://www.w3.org/WAI/ARIA/apd/roles/list/
