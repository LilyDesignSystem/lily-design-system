# Splitter

A focusable separator for resizing adjacent panels. It handles keyboard input and pointer dragging, updates `aria-valuenow` and sets `--splitter-position` on the separator. Use the reported value to size the panels in your layout.

Set `aria-disabled="true"` to keep the separator focusable while locking its position. A held arrow key continues to resize an unlocked pane. Enter toggles the pane once per press.

## Usage

```tsx
<Splitter
  label="Resize sidebar"
  orientation="vertical"
  value={40}
  min={20}
  max={80}
  step={2}
/>
```

## Props

- `label` (required string) names the separator for assistive technology.
- `orientation` describes the divider itself. A vertical divider moves left and right. A horizontal divider moves up and down. The default is `"vertical"`.
- `value` defaults to 50. The separator keeps its position between `min` (default 0) and `max` (default 100).
- `step` defaults to 1 and must be a positive finite number.
- `unitSize` sets the number of CSS pixels per unit. With it, dragging measures movement from the press point. Without it, the position is a percentage of the parent measured from the inline start or top.
- `onChange(value)` receives each new position.
- `onCommit(value)` receives the settled position after a key moves the divider or a drag that moved it ends. Save layout preferences here.
- Additional HTML attributes go on the separator div.

## Keyboard interactions

Tab to the separator. Use Left and Right for a vertical divider, or Up and Down for a horizontal divider. Left and Right follow the writing direction. Hold Shift to move ten steps at a time.

Home and End move to the minimum and maximum. Enter collapses to the minimum or restores the previous position.

## References

- [WAI-ARIA Window Splitter Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)
- [WAI-ARIA Separator Role](https://www.w3.org/TR/wai-aria-1.2/#separator)
