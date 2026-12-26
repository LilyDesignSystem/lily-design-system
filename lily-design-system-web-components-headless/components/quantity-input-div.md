# QuantityInputDiv

`<lily-quantity-input-div>`: a quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md P29-T8). Builds a light-DOM `<div class="quantity-input-div" role="group">` with a labelled number input and, for more than one unit, a labelled unit `<select>`; one unit is text linked by aria-describedby. Nothing is converted.

- Element: `<lily-quantity-input-div>`

## Form submission

With `name="weight"`, the form sends `weight-magnitude` and `weight-unit`. The unit is a hidden field when there is only one choice. Set `form` to the id of a separate form to associate both fields with it.

Changing the unit updates the number's limits and keeps the amount as entered. A reset restores the defaults from the `magnitude` and `unit` attributes. If that unit is unavailable, the first available unit supplies the limits and the submitted value. Cancelling the reset preserves the edit.

Updating labels or unit limits keeps the active field focused. The number
field also stays in place when the list changes to a single unit. The
limits update before an `input` event bubbles to the form.

## Usage

From the Storybook story, `components/quantity-input-div.stories.ts`.

```html
<lily-quantity-input-div
  label="Weight"
  magnitude-label="Amount"
  unit-label="Unit"
  units='[{"value":"kg","label":"kilograms","min":0,"max":300,"step":0.1},{"value":"[lb_av]","label":"pounds","min":0,"max":660,"step":0.1}]'
  name="weight"
></lily-quantity-input-div>
```

## Attributes

label, magnitude-label, unit-label, units (a JSON array of { value, label, min?, max?, step? }), magnitude, unit, name, required, disabled, id (read once). Properties: magnitude, unit.
