# CollectionList

A compact list of multiple related items — articles, events, and similar — typically containing CollectionListItem children.

- Element: `<lily-collection-list>`

## Usage

From the Storybook story, `components/collection-list.stories.ts`.

```html
<lily-collection-list label="Recent articles"
  ><li>Open day</li>
  <li>Career fair</li></lily-collection-list
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<ul>`.

## References

- `components/collection-list/index.md` (canonical contract)
- US Web Design System Collection: https://designsystem.digital.gov/components/collection/
