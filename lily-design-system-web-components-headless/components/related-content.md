# RelatedContent

An `<aside>` complementary landmark listing links to related or supporting information.

Note on scope: the canonical AGENTS.md documents a `title` (required heading text) + `headingLevel` contract with a rendered heading tied via aria-labelledby. Every other headless catalog (React, Svelte, Vue, Blazor, HTML) implements a plain `<aside aria-label>` wrapper with no heading element at all — a real, catalog-wide inconsistency between the doc and every implementation. This follows the cross-catalog majority.

- Element: `<lily-related-content>`

## Usage

From the Storybook story, `components/related-content.stories.ts`.

```html
<lily-related-content label="Related guidance"
  ><ul>
    <li><a href="/guide-a">Guide A</a></li>
    <li><a href="/guide-b">Guide B</a></li>
  </ul></lily-related-content
>
```

## Attributes

- `label` — optional. Accessible name for the aside, via aria-label.

## References

- `components/related-content/index.md` (canonical contract)
