# SummaryList

A `<dl>` presenting key-value summary pairs — order summaries, account settings, form review data, and similar. Children are typically `<dt>`/`<dd>` pairs or SummaryListItem components.

- Element: `<lily-summary-list>`

## Usage

From the Storybook story, `components/summary-list.stories.ts`.

```html
<lily-summary-list label="Order summary"
  ><dt>Product</dt>
  <dd>Widget</dd>
  <dt>Quantity</dt>
  <dd>3</dd>
  <dt>Total</dt>
  <dd>$29.97</dd></lily-summary-list
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `...rest` — spread onto the `<dl>`.

## References

- `components/summary-list/index.md` (canonical contract)
- MDN dl element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dl
