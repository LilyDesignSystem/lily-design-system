# InputGroup

A group wrapping an input with prefix and suffix addons.

See `components/input-group/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Prefix`, `Suffix`: RenderFragment — `span.input-group-prefix` before and `span.input-group-suffix` after the input
- `CssClass`: string — extra CSS classes appended to `input-group`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<InputGroup>
    Content
</InputGroup>
```
