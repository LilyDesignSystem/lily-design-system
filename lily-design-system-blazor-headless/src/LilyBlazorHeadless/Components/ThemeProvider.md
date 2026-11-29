# ThemeProvider

A container that applies CSS custom properties from a theme object to its children.

See `components/theme-provider/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Theme`: nested dictionary — flattened to `--theme-{path}` custom properties
- `Base`: string (default `light`) — `data-theme`
- `CssClass`: string — extra CSS classes appended to `theme-provider`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<ThemeProvider>
    Content
</ThemeProvider>
```
