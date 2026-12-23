# Thinking

A collapsible block for a model's reasoning, on native `<details>`/`<summary>`. Closed by default.

## Props

- `className`: string (optional)
- `label`: string (required) -- summary text
- `open`: boolean (default `false`); `onChange(open)`
- `streaming`: boolean -- sets `data-streaming="true"` and `aria-busy="true"` on the root
- `children`: ReactNode -- inside `.thinking-content`
- `...restProps` -- spread onto `<details>`

## Implementation Notes

Deviation from the brief's naming: the open-state callback is `onChange` (as `Collapsible`/`Expander` do), not `onOpenChange`.

Set `aria-disabled="true"` to keep the disclosure focusable while preventing clicks, Enter and Space from changing its state. Changing `open` updates the disclosure without calling `onChange`. The `onToggle` handler receives the native disclosure event independently.

## Usage

```tsx
<Thinking
  label="Thinking"
  streaming={busy}
>
  Step 1...
</Thinking>
```

## Keyboard Interactions

Native summary: Enter / Space.

## Related components

`Collapsible`.
