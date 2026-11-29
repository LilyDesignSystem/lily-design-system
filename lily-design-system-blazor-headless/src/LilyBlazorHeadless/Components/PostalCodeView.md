# PostalCodeView

A read-only display of a postal or ZIP code.

See `components/postal-code-view/index.md` for canonical documentation.

## Parameters

- `CssClass`: string — extra CSS classes appended to `postal-code-view`
- `ChildContent`: RenderFragment — component content
- `Text`: string — the postal code shown; `ChildContent` wins over it
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<PostalCodeView>
    Content
</PostalCodeView>
```
