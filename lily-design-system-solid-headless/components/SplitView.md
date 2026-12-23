# SplitView

A two-panel resizable layout container with a draggable divider between them. Inspired by Adobe Spectrum.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label for the container.
- `orientation` — "horizontal" | "vertical", default "horizontal".
- `primary` — JSX.Element, REQUIRED. First panel content.
- `secondary` — JSX.Element, REQUIRED. Second panel content.
- `divider` — JSX.Element, optional. Custom divider content.
- `splitPercent` — number 0-100, default 50. Initial split position as percentage.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Behavior

The default separator uses the group label and points to the primary panel with `aria-controls`. Keyboard and pointer changes update `data-split-percent` on the group and `--splitter-position` on the separator. The application styles the panels. Supply an accessible name on a custom divider. Use `onSplitChange` to store the position.

- Renders sections for primary and secondary content
- When `divider` is not provided, renders a default `<div role="separator" aria-orientation aria-valuenow aria-valuemin aria-valuemax tabIndex={0}>`

## Headless rules

- No CSS, no inline styles
- All user-facing strings are consumer-supplied (i18n)

## References

- Adobe Spectrum SplitView: https://spectrum.adobe.com/page/split-view/
