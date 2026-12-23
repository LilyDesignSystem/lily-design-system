# SplitView

SplitView groups two panels with a draggable, keyboard-accessible divider. Each panel can contain an independent split view.

## Usage

```tsx
<SplitView
  label="Editor and preview"
  orientation="vertical"
  splitPercent={60}
  primary={<p>Editor</p>}
  secondary={<p>Preview</p>}
/>
```

## Props

- `label` (required string) names the group and the default separator. Use distinct labels for nested views.
- `primary` and `secondary` (required React nodes) supply the two sections.
- `orientation` describes the divider. A horizontal divider moves up and down. A vertical divider moves left and right. The default is `"horizontal"`.
- `splitPercent` sets the primary panel's share, clamped to 0–100. The default is 50.
- `onSplitChange(value)` reports each new percentage. Use this value to size the panels in your layout.
- `divider` replaces the default separator. A custom Splitter supplies its own label, orientation, value and step.
- Additional HTML attributes go on the root div, which exposes `data-orientation` and `data-split-percent`.

## Accessibility and interaction

The default divider is a focusable separator. Its `aria-controls` identifies the primary section and `aria-valuenow` reports the percentage. Drag it or use the arrow keys along its axis. Hold Shift for ten steps. Home and End move to the bounds. Enter collapses or restores the primary panel.

## References

- [WAI-ARIA Window Splitter Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)
- [Adobe Spectrum SplitView](https://spectrum.adobe.com/page/split-view/)
