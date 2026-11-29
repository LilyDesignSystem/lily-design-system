# Resizable

A container that the user can resize by dragging.

See `components/resizable/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `Direction`: string (default `both`) — `data-resize`; the region is focusable (`tabindex="0"`) so the keyboard can scroll it
- `CssClass`: string — extra CSS classes appended to `resizable`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Resizable Label="...">
    Content
</Resizable>
```
