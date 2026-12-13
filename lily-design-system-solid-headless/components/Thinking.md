# Thinking

A headless collapsible block for a model's reasoning, built on native `<details>`/`<summary>`. Closed by default. While `streaming`, the root carries data-streaming and aria-busy.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Summary text.
- `open` — boolean, default false. Bindable; supports onChange.
- `streaming` — boolean, default false.
- `children` — JSX.Element. Reasoning content (inside .thinking-content).
- `...restProps` — spread onto the root `<details>`.

## Keyboard

- native summary (Enter / Space).
