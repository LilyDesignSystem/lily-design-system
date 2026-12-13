# ShowMore

A headless "show more / show less" toggle. The content is always in the DOM and accessibility tree; the visual clamp is consumer CSS keyed on data-expanded on .show-more-content (no inline style).

## Props

- `class` — string, optional. CSS class name.
- `moreLabel, lessLabel` — string, required. Button text per state (no default).
- `expanded` — boolean, default false. Bindable; supports onChange.
- `children` — JSX.Element. The content.
- `...restProps` — spread onto the root `<div>`.

## Keyboard

- native `<button>` (Enter / Space).

## Accessibility

- aria-expanded + aria-controls on the button.
