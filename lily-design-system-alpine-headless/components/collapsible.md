# Collapsible

A container that can be expanded or collapsed.

- HTML tag: `<details>`
- CSS class: `collapsible`

## Markup

The markup to copy, as the package ships it.

```html
<details class="collapsible">
  <summary class="collapsible-summary">
    <!-- Consumer provides summary -->
  </summary>
  <div class="collapsible-body">
    <!-- Consumer provides content -->
  </div>
</details>
```

## Keyboard

Tab to the summary, Enter or Space to expand and collapse

## Accessibility

native disclosure semantics; no ARIA added

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
