# QuickExitLink

A link that leaves the page at once for a safe site, by activating it or by pressing Shift three times.

- HTML tag: `<a>`
- CSS class: `quick-exit-link`

## Markup

The markup to copy, as the package ships it.

```html
<a
  class="quick-exit-link"
  href="https://www.example.org/"
  rel="nofollow noreferrer"
  x-data="lilyQuickExit()"
  >Exit this page</a
>
```

## Keyboard

Tab to the link and Enter to leave; Shift pressed on its own three times anywhere on the page also leaves

## Accessibility

a native link named by its text; rel="nofollow noreferrer"; leaving replaces the history entry

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
