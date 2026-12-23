# QuantityInputDiv

A quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md P29-T8). The canonical contract is
`components/quantity-input-div/index.md`.

## Props

- `className`: string (optional) -- CSS class appended to `quantity-input-div`
- `label`: string (required) -- the group's name
- `magnitudeLabel`: string (required) -- the number input's label
- `unitLabel`: string (required when there is more than one unit) -- the unit select's label
- `units`: units (required) -- `{ value, label, min?, max?, step? }`, the first the default; the number takes the chosen unit's limits
- `magnitude`, `unit`: string -- the number as typed and the unit chosen; two-way
- `name`: string (optional) -- base name for `-magnitude` and `-unit`

## Form submission

With `name="weight"`, the form sends `weight-magnitude` and `weight-unit`. The unit is a hidden field when there is only one choice. Set `form` to the id of a separate form to associate both fields with it.

Changing the unit updates the number's limits and keeps the amount as entered. A reset restores the starting amount and unit. If that unit is unavailable, the first available unit supplies the limits and the submitted value. Cancelling the reset preserves the edit.

A reset leaves the change callbacks silent. If the parent also stores these values, restore them in its form reset handler.

## Usage

```tsx
<QuantityInputDiv
  label="Weight"
  magnitudeLabel="Amount"
  unitLabel="Unit"
  units={units}
  onMagnitudeChange={setMagnitude}
  onUnitChange={setUnit}
/>
```
