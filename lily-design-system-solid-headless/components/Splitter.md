# Splitter

A headless draggable separator between resizable panels that uses the ARIA separator role with keyboard focus and value tracking. Renders a `<div>` with orientation, value range, and accessible labeling. Used between adjacent panels to provide a visual and interactive handle for resizing.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for the splitter via aria-label.
- `orientation` — "horizontal" | "vertical", default "vertical". The split direction.
- `value`, `min`, `max` — position and bounds, defaulting to 50, 0 and 100.
- `onChange` — receives each new position.
- `onCommit` — receives the settled position after a moving key press or drag.
- `step` — number, default 1. How far one arrow press moves it; Shift moves ten.
- `unitSize` — number, default undefined. Pixels per unit: a drag is then relative to where it was pressed, and with 1 the value is in CSS pixels.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Splitter
  label="Resize panels"
  orientation="vertical"
/>
```

```tsx
<Splitter
  label="Resize editor and preview"
  orientation="horizontal"
/>
```

```tsx
<Splitter
  label="Resize sidebar"
  orientation="vertical"
  value={256}
  min={208}
  max={480}
  unitSize={1}
/>
```

## Keyboard

- Tab: moves focus to the splitter

Use the arrow keys along the resize axis. Hold Shift to move ten steps. Home and End move to the bounds. Enter collapses to the minimum and restores the previous position. A vertical separator reverses its left and right keys in a right-to-left layout.

## Accessibility

- role="separator" identifies the element as a separator between regions
- aria-label provides an accessible name describing the splitter's purpose
- aria-orientation indicates horizontal or vertical direction
- aria-valuenow/aria-valuemin/aria-valuemax report the split position
- tabindex="0" makes the splitter keyboard-focusable

## Internationalization

- The label prop externalizes the accessible label string

## References

- WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
- WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator
