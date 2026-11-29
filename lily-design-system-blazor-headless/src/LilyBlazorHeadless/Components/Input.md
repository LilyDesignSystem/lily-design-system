# Input

A generic HTML input element.

See `components/input/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `Type`: string (default `text`) — the input type
- `CssClass`: string — extra CSS classes appended to `input`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Input Label="...">
    Content
</Input>
```
