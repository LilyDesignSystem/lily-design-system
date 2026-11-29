# TimelineListItem

One event in a timeline list.

See `components/timeline-list-item/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Datetime`, `Heading`: string — a `time` element, machine-readable and in words
- `CssClass`: string — extra CSS classes appended to `timeline-list-item`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<TimelineListItem>
    Content
</TimelineListItem>
```
