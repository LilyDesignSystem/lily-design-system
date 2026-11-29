# CalendarTableTD

A calendar table interactive grid data cell for managing dates, days, etc. <td>.

See `components/calendar-table-td/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Selected`, `Today`: bool — `aria-selected` with the roving `tabindex` (0, else -1), and `aria-current="date"`
- `CssClass`: string — extra CSS classes appended to `calendar-table-td`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<CalendarTableTD>
    Content
</CalendarTableTD>
```
