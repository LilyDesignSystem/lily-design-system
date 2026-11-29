# SummaryBox

A boxed callout highlighting key takeaways or next steps from a longer page.

See `components/summary-box/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Heading`: string — `h3.summary-box-heading`, with the children in `div.summary-box-body`; it names the box when there is no `Label`
- `CssClass`: string — extra CSS classes appended to `summary-box`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<SummaryBox>
    Content
</SummaryBox>
```
