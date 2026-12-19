# Tooltip

A small popup showing descriptive text on hover or focus.

See `components/tooltip/index.md` for canonical documentation.

With `TriggerId` or `Trigger` it shows on the trigger's hover and keyboard focus, and Escape dismisses it. Without them, the consumer's trigger sets `Visible`.

## Parameters

- `Label`: string (required) — the text
- `Visible`: bool — the consumer owns it
- `TriggerId`: string — the trigger's id
- `Trigger`: `Func<ElementReference?>` — the trigger element itself, read after the first render; it wins over `TriggerId`
- `Id`: string — for `aria-describedby`
- `CssClass`, `AdditionalAttributes`

## Usage

```razor
<Tooltip Id="tip" Label="Help" Visible="visible" style="position-anchor: --trigger" />
```
