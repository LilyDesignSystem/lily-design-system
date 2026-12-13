# EmptyState

A placeholder shown when a list, table, or view has nothing to display yet, with room for guidance and an action.

- HTML tag: `<div>`
- CSS class: `empty-state`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="empty-state"
  role="group"
  aria-label="No results"
>
  <h2>Nothing here yet</h2>
  <p>Try a different search.</p>
  <button type="button">Clear filters</button>
</div>
```

## Keyboard

None (passive element); any action is a consumer-supplied button/link

## Accessibility

when a label is given, role="group" and aria-label name the region; without

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
