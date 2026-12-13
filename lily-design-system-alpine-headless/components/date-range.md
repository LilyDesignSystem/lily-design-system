# DateRange

Paired start and end date inputs.

- HTML tag: `<fieldset containing two input type="date">`
- CSS class: `date-range`

## Markup

The markup to copy, as the package ships it.

```html
<fieldset
  class="date-range"
  aria-label="Trip dates"
>
  <input
    class="date-input"
    type="date"
    aria-label="Departure"
  />
  <input
    class="date-input"
    type="date"
    aria-label="Return"
  />
</fieldset>
```

## Keyboard

native date-input keys (Tab between the two, arrows within)

## Accessibility

aria-label on the fieldset (group name) and on each input

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
