# StepList

An ordered list of step items showing progress through a multi-step process.

- HTML tag: `<ol>`
- CSS class: `step-list`

## Markup

The markup to copy, as the package ships it.

```html
<ol
  class="step-list"
  aria-label=""
  data-current=""
>
  <!-- Consumer provides one or more <li class="step-list-item"> children -->
</ol>
```

## Keyboard

None directly (each step item, if interactive, manages its own focus)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
