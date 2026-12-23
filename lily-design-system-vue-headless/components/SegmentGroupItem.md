# SegmentGroupItem

SegmentGroupItem is a single segment option within a SegmentGroup. It renders as a `<button>` with `role="radio"` and `aria-checked`, following the WAI-ARIA radio group pattern. Each item represents one mutually exclusive option in the segmented control.

Use SegmentGroupItem inside a SegmentGroup to build custom segmented controls such as view mode toggles (grid/list), filter selections, or display density controls.

## Implementation Notes

- Renders a `<button>` element with `role="radio"` for ARIA semantics
- `aria-checked` reflects the `checked` prop to indicate selection state
- Uses roving tabindex: `tabindex="0"` when checked, `tabindex="-1"` otherwise
- `data-value` attribute exposes the segment value for CSS styling or JS queries
- Supports `disabled` prop to prevent interaction
- Spreads `restProps` onto the button for consumer customization

## Props

- `checked`: boolean (default `false`) -- whether this segment is currently selected
- `value`: string (default `""`) -- value associated with this segment, exposed as `data-value`
- `disabled`: boolean (default `false`) -- whether the segment is disabled
- default slot (required) -- label content to render inside the button
- `...restProps`: unknown -- additional attributes spread onto the `<button>` element

## Usage

```vue
<SegmentGroup label="View">
  <SegmentGroupItem
    :checked="mode === 'grid'"
    value="grid"
    @click="mode = 'grid'"
  >
    Grid
  </SegmentGroupItem>
  <SegmentGroupItem
    :checked="mode === 'list'"
    value="list"
    @click="mode = 'list'"
  >
    List
  </SegmentGroupItem>
</SegmentGroup>
```

## Keyboard Interactions

Tab enters at the checked segment or the first available one. Arrow keys select the next or previous enabled segment, wrapping at either end. Left and Right follow the writing direction. Space and Enter activate the focused segment.

Each activation clicks the segment. Use `@click` to update your view and pass the corresponding `checked` values back to the group. The buttons default to `type="button"` so selecting a view leaves a surrounding form unsubmitted.

## ARIA

- `role="radio"` -- identifies this button as a radio-like option within a radiogroup
- `aria-checked` -- indicates whether this segment is selected (`true`) or not (`false`)
- Roving tabindex -- only the checked item has `tabindex="0"`, others have `tabindex="-1"`

## References

- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
