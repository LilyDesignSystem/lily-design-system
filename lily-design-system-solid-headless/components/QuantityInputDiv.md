# QuantityInputDiv

Enter an amount and choose a unit. Each entry in `units` has a `value`, a `label` and optional `min`, `max` and `step` constraints. Supply `magnitudeLabel` and, for multiple units, `unitLabel` in the language of the form.

## Form submission

With `name="weight"`, the form sends `weight-magnitude` and `weight-unit`. The unit is a hidden field when there is only one choice. Set `form` to the id of a separate form to associate both fields with it.

Changing the unit updates the number's limits and keeps the amount as entered. A reset restores the starting amount and unit. If that unit is unavailable, the first available unit supplies the limits and the submitted value. Cancelling the reset preserves the edit.

A reset leaves the change callbacks silent. If the parent also stores these values, restore them in its form reset handler.
