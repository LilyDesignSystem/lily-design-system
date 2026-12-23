# QuantityInputDiv

A quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md P29-T8). The canonical contract is
`components/quantity-input-div/index.md`.

## Props

- `CssClass`: string (optional) -- CSS class appended to `quantity-input-div`
- `Label`: string (required) -- the group's name
- `MagnitudeLabel`: string (required) -- the number input's label
- `UnitLabel`: string (required when there is more than one unit) -- the unit select's label
- `Units (QuantityUnit records)`: units (required) -- `{ value, label, min?, max?, step? }`, the first the default; the number takes the chosen unit's limits
- `@bind-Magnitude`, `@bind-Unit`: string -- the number as typed and the unit chosen; two-way
- `Name`: string (optional) -- base name for `-magnitude` and `-unit`

Set `Form` to the id of a separate form to associate all the fields with it. Use `Name` as the base for field names. If the selected unit is no longer offered, the number takes the limits of the first available unit and the select shows that same unit. A single unit is submitted in a hidden input.

## Usage

```razor
<QuantityInputDiv Label="Weight" MagnitudeLabel="Amount" UnitLabel="Unit" Units="units" Name="weight" @bind-Magnitude="magnitude" @bind-Unit="unit" />
```

With the quantity outside the form, both `weight-magnitude` and `weight-unit` still belong to `measurements`.

```razor
<form id="measurements">
    <button type="submit">Save</button>
</form>
<QuantityInputDiv Label="Weight" MagnitudeLabel="Amount" UnitLabel="Unit"
    Units="units" Name="weight" Form="measurements" Unit="kg" />

@code {
    private readonly QuantityUnit[] units = [new("kg", "kilograms"), new("g", "grams")];
}
```
