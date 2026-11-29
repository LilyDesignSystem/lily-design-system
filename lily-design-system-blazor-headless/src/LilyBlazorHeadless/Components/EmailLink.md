# EmailLink

A mailto hyperlink for an email address.

See `components/email-link/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Email`: string — the address; the link is `mailto:` it and its text is the address (`Href` is kept for older callers and wins)
- `CssClass`: string — extra CSS classes appended to `email-link`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<EmailLink>
    Content
</EmailLink>
```
