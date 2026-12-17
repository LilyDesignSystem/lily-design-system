# ObservationView

A read-only display of a clinical observation or test result, with its unit, reference range and interpretation flag.

- HTML tag: `<span>`
- CSS class: `observation-view`

## Markup

The markup to copy, as the package ships it.

```html
<span
  class="observation-view"
  data-interpretation="H"
  data-status="final"
  ><span class="screen-reader-span">Potassium&nbsp;</span
  ><span class="observation-view-value">5.9</span>&#160;<span class="observation-view-unit"
    >mmol/L</span
  >
  <span class="observation-view-flag">High</span>
  <span class="observation-view-range">3.5–5.3</span>
  <span class="observation-view-range"
    ><span class="observation-view-range-label">Critical</span> above 6.5</span
  >
  <meter
    class="observation-view-meter"
    aria-hidden="true"
    value="5.9"
    min="2"
    max="8"
    low="3.5"
    high="5.3"
    optimum="4.4"
  ></meter
></span>
```

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
