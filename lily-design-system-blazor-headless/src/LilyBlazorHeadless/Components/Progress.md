# Progress

A horizontal progress bar showing completion.

See `components/progress/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `Max`: double (default `100`, as Svelte; the browser's own default is 1) — the upper bound
- `CssClass`: string — extra CSS classes appended to `progress`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Progress Label="...">
    Content
</Progress>
```
