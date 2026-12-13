# DontList

A list of discouraged actions or practices to avoid, paired with DoList to form do/don't guidance patterns.

- Element: `<lily-dont-list>`

## Usage

From the Storybook story, `components/dont-list.stories.ts`.

```html
<lily-dont-list
  ><li>Skip alt text</li>
  <li>Use only color for meaning</li></lily-dont-list
>
```

## Attributes

- `label` — required. Accessible name, via aria-label.
- `...rest` — spread onto the `<ul>`.

## References

- `components/dont-list/index.md` (canonical contract)
- MDN ul element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul
- WAI list role: https://www.w3.org/WAI/ARIA/apd/roles/list/
