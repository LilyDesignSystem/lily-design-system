# DescriptionListItem

A plain `<div>` for one item's content inside a description list. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). The consumer's own light-DOM children (typically a `<dt>`/`<dd>` pair — valid per HTML5 inside a `<dl>`) stay exactly where they are.

No `label`: a `<div>` is generic, and ARIA does not allow naming a generic element. The consumer's `<dt>` names the group.

- Element: `<lily-description-list-item>`

## Usage

From the Storybook story, `components/description-list-item.stories.ts`.

```html
<lily-description-list-item
  ><dt>Name</dt>
  <dd>Ada Lovelace</dd></lily-description-list-item
>
```

## References

- `components/description-list-item/index.md` (canonical contract)
