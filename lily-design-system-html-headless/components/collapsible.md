# Collapsible

A container that can be expanded or collapsed.

- HTML tag: `<details>`
- CSS class: `collapsible (collapsible-summary, collapsible-body)`

## Usage

Add the open attribute to start expanded.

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

Tab to the summary, Enter or Space to toggle (native)

## Accessibility

native `<details>` and `<summary>`; no ARIA added
