# TelLink

A tel hyperlink for a telephone number.

See `components/tel-link/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Phone`: string — the number with its country code; the link is `tel:` it and its text is the number (`Href` wins when set)
- `CssClass`: string — extra CSS classes appended to `tel-link`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<TelLink>
    Content
</TelLink>
```
