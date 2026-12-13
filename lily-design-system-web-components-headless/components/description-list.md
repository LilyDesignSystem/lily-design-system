# DescriptionList

A native `<dl>` displaying information in key-value (term/description) format. Children are typically DescriptionListItem components, each wrapping a term and its description(s) — note DescriptionListItem itself renders a `<div>`, not an `<li>`, since `<dl>` content is `<dt>`/`<dd>` pairs, not list items.

- Element: `<lily-description-list>`

## Usage

From the Storybook story, `components/description-list.stories.ts`.

```html
<lily-description-list label="Order details"
  ><dt>Name</dt>
  <dd>Widget</dd>
  <dt>Quantity</dt>
  <dd>3</dd></lily-description-list
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<dl>`.

## References

- `components/description-list/index.md` (canonical contract)
- MDN dl element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl
