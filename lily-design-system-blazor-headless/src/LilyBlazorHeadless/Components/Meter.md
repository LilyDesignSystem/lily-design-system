# Meter

A gauge displaying a scalar value within a known range.

See `components/meter/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `Min`: double (default `0`) — the lower bound
- `Max`: double (default `100`, as Svelte; the browser's own default is 1) — the upper bound
- `CssClass`: string — extra CSS classes appended to `meter`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Meter Label="...">
    Content
</Meter>
```
