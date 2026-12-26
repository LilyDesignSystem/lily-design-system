# QuantityInputDiv

A quantity entered as a number and a unit, each unit with its own limits.

- HTML tag: `<div role="group">`
- CSS class: `quantity-input-div`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="quantity-input-div"
  x-data="lilyQuantityInputDiv"
  role="group"
  aria-label="Weight"
>
  <label for="weight-magnitude">Amount</label>
  <input
    class="quantity-input-div-magnitude"
    id="weight-magnitude"
    name="weight-magnitude"
    type="number"
    inputmode="decimal"
    min="0"
    max="300"
    step="0.1"
  />
  <label for="weight-unit">Unit</label>
  <select
    class="quantity-input-div-unit"
    id="weight-unit"
    name="weight-unit"
  >
    <option
      value="kg"
      data-min="0"
      data-max="300"
      data-step="0.1"
      selected
    >
      kilograms
    </option>
    <option
      value="[lb_av]"
      data-min="0"
      data-max="660"
      data-step="0.1"
    >
      pounds
    </option>
  </select>
</div>
```

## Unit limits

Set `data-min`, `data-max` and `data-step` on each option as needed.
The plugin applies the selected option's limits to the number field on
startup, on unit changes and after a form reset. It removes any limit
the selected option omits and leaves the number as entered. For a single
fixed unit, set the limits directly on the input.

## Keyboard

Tab moves between the number and the unit; each is a native control

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
