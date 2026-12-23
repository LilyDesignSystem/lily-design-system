# HorizontalScroller

A horizontally scrollable content container.

See `components/horizontal-scroller/index.md` for canonical documentation.

ArrowLeft, ArrowRight, Home and End are in `HorizontalScroller.razor.js`, which needs an interactive render mode.

## Parameters

- `Label`: string (required) — accessible name of the region
- `Step`: double, default 100 — pixels per arrow key, rendered as `data-step`
- `CssClass`: string — extra CSS classes appended to `horizontal-scroller`
- `ChildContent`: RenderFragment — the content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<HorizontalScroller Label="Gallery" Step="200">
    ...
</HorizontalScroller>
```

## Keyboard use inside the region

The region handles Left, Right, Home and End when the region itself has focus. A text input inside it keeps those keys for editing. The region also leaves canceled events, composition and browser shortcuts alone. Scrolling is immediate when the operating system requests reduced motion or the document root has `data-motion="reduce"`.

```razor
<HorizontalScroller Label="Weekly notes">
    <label>Monday <input type="text" /></label>
    <label>Tuesday <input type="text" /></label>
</HorizontalScroller>
```
