# EarlyWarningScoreView

A read-only display of an early warning score, with its band and escalation text.

- HTML tag: `<span>`
- CSS class: `early-warning-score-view`

## Markup

The markup to copy, as the package ships it.

```html
<span
  class="early-warning-score-view"
  data-band="high"
  ><span class="early-warning-score-view-system">NEWS2</span>
  <span class="early-warning-score-view-score">7</span>
  <span class="early-warning-score-view-band">High</span>
  <span class="early-warning-score-view-escalation">Urgent response</span></span
>
```

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
