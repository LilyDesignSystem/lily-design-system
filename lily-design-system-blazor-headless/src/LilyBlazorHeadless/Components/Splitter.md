# Splitter

A draggable divider for resizing adjacent panels.

See `components/splitter/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `Step`: double (default: 1) — how far one arrow press moves it; Shift moves ten
- `UnitSize`: double? — pixels per unit: a drag is then relative to where it was pressed, and with 1 the value is in CSS pixels
- `CssClass`: string — extra CSS classes appended to `splitter`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Splitter Label="...">
    Content
</Splitter>
```
