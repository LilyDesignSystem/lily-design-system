# FlexStack

A flex layout container for vertical or horizontal stacking with consistent gap.

See `components/flex-stack/index.md` for canonical documentation.

## Parameters

- `CssClass`: string — extra CSS classes appended to `flex-stack`
- `ChildContent`: RenderFragment — component content
- `Gap` (default `1rem`), `Align`, `Justify`: string — written, with `Direction`, as the inline flex style Svelte writes
- `InlineStyle`: bool (default `true`) — `false` writes no `style` attribute; the layout is `data-direction`, `data-gap`, `data-align` and `data-justify` for your stylesheet, for a Content Security Policy without `'unsafe-inline'` styles (tasks.md P96-T28)
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<FlexStack>
    Content
</FlexStack>
```
