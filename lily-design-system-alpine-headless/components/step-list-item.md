# StepListItem

One step in a step list with status of waiting, in progress, finished, or error.

- HTML tag: `<li>`
- CSS class: `step-list-item`

## Markup

The markup to copy, as the package ships it.

```html
<li
  class="step-list-item"
  data-status="waiting"
  aria-label=""
>
  <!-- Consumer provides the step content (typically title and description) -->
</li>
```

## Keyboard

None directly (consumer-supplied child controls manage focus)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
