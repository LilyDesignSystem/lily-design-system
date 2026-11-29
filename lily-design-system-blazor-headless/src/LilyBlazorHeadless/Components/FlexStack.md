# FlexStack

A flex layout container for vertical or horizontal stacking with consistent gap.

See `components/flex-stack/index.md` for canonical documentation.

## Parameters

- `CssClass`: string — extra CSS classes appended to `flex-stack`
- `ChildContent`: RenderFragment — component content
- `Gap` (default `1rem`), `Align`, `Justify`: string — written, with `Direction`, as the inline flex style Svelte writes
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<FlexStack>
    Content
</FlexStack>
```
