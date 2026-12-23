# DateField

A structured field for entering date components.

See `components/date-field/index.md` for canonical documentation.

## Parameters

- `Label`: string (required)
- Supply `YearLabel`, `MonthLabel` and `DayLabel` for each part shown.
- Set `Precision` to `day`, `month` or `year`. Use `@bind-Value` for the corresponding `YYYY-MM-DD`, `YYYY-MM` or `YYYY` value.
- Set `Order` to `ymd`, `mdy` or `dmy` to arrange the fields.
- `Description`, `Error`: string; `Required`, `Disabled`: bool
- `Id`: string — the base id for each part
- `CssClass`, `AdditionalAttributes`

Set `Form` to the id of a separate form to associate all the fields with it. Use `Name` as the base for field names.

## Usage

```razor
<DateField Label="Birthday" YearLabel="Year" MonthLabel="Month" DayLabel="Day" Name="birthday" Error="@error" @bind-Value="birthday" />
```
