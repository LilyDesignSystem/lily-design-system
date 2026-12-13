# QuantityInputDiv

`<lily-quantity-input-div>`: a quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md P29-T8). Builds a light-DOM `<div class="quantity-input-div" role="group">` with a labelled number input and, for more than one unit, a labelled unit `<select>`; one unit is text linked by aria-describedby. Nothing is converted.

- Element: `<lily-quantity-input-div>`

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
