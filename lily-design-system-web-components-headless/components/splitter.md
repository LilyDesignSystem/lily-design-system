# Splitter

A keyboard and pointer-operated separator for resizing adjacent panels. The element keeps `aria-valuenow` and `--splitter-position` in sync.

- Element: `<lily-splitter>`

## Usage

From the Storybook story, `components/splitter.stories.ts`.

```html
<lily-splitter
  label="Resize file tree and editor"
  orientation="vertical"
></lily-splitter>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `orientation` — "horizontal" | "vertical", default "vertical".
- `value`, `min`, `max` — position and bounds, defaulting to 50, 0 and 100.
- `step` — how far one arrow press moves it, default 1; Shift moves ten.
- `unit-size` — pixels per unit: a drag is then relative to where it was pressed, and with 1 the value is in CSS pixels.

## Interaction

Use the arrow keys along the resize axis. Hold Shift to move ten steps. Home and End move to the bounds. Enter collapses to the minimum and restores the previous position. A vertical separator reverses its left and right keys in a right-to-left layout.

Read `event.detail.value` on `splitter-change` for live changes. Use `splitter-commit` to save a layout once after a moving key press or a drag that changed the position. Changes to the attributes update the handle without emitting user events.

## References

- `components/splitter/index.md` (canonical contract)
- WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
- WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator
