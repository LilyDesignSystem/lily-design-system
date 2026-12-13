# SegmentGroupItem

A single segment option within a SegmentGroup (role="radiogroup"). Renders as a `<button>` with role="radio" and aria-checked to indicate selection state. Uses roving tabindex so only the checked item receives tab focus. Used inside SegmentGroup to build custom segmented controls like view mode toggles.

## Props

- `class` — string, optional. CSS class name.
- `checked` — boolean, default false. Whether this segment is currently selected.
- `value` — string, default "". Value associated with this segment, exposed as data-value.
- `disabled` — boolean, default false. Whether the segment is disabled.
- `children` — JSX.Element, required. Label content to render inside the button.
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Usage

```tsx
<SegmentGroupItem
  checked={true}
  value="grid"
>
  Grid
</SegmentGroupItem>
```

```tsx
<SegmentGroup label="View">
  <SegmentGroupItem
    checked={mode === "grid"}
    value="grid"
    onClick={() => setMode("grid")}
  >
    Grid
  </SegmentGroupItem>
  <SegmentGroupItem
    checked={mode === "list"}
    value="list"
    onClick={() => setMode("list")}
  >
    List
  </SegmentGroupItem>
</SegmentGroup>
```

## Keyboard

- Tab: focus moves to the checked segment (roving tabindex)
- Space/Enter: activates the focused segment (native button behavior)
- Arrow Left/Right: consumer should implement on the parent SegmentGroup

## Accessibility

- role="radio" identifies this button as a radio-like option within a radiogroup
- aria-checked indicates whether this segment is selected (true/false)
- Roving tabindex: checked item has tabindex="0", others have tabindex="-1"
- data-value exposes the segment value for CSS or JS queries

## Internationalization

- Label content comes through the children prop for localization

## References

- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
