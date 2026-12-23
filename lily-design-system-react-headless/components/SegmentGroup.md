# SegmentGroup

SegmentGroup is a headless container for segmented controls that uses the ARIA `radiogroup` role. It groups a set of mutually exclusive options, such as view mode toggles (grid/list), filter selections, or display density controls.

Use SegmentGroup when you need a set of visually distinct toggle buttons where only one option can be active at a time. Unlike RadioGroup which wraps native radio inputs in a fieldset, SegmentGroup uses a `<div>` with `role="radiogroup"` and expects children to be buttons with `role="radio"` and `aria-checked` attributes. This makes it suitable for custom segmented control UIs that go beyond standard radio button appearance.

## Implementation Notes

- Renders a `<div>` element with `role="radiogroup"` for ARIA semantics
- The `aria-label` attribute provides an accessible name for the group
- Consumer provides segment button children, each with `role="radio"` and `aria-checked`
- The group updates `aria-checked` and the keyboard entry point when a segment is activated
- Spreads `restProps` onto the div for consumer customization
- Uses TypeScript typed props

## Props

- `label`: string (required) -- accessible label for the segment group, applied via `aria-label`
- `children`: ReactNode (required) -- segment button elements to render inside the group
- `...restProps`: unknown -- additional attributes spread onto the `<div>` element

## Usage

```tsx
<SegmentGroup label="View">
  <SegmentGroupItem
    checked
    value="grid"
  >
    Grid
  </SegmentGroupItem>
  <SegmentGroupItem value="list">List</SegmentGroupItem>
</SegmentGroup>
```

## Keyboard Interactions

Tab enters at the checked segment or the first available one. Arrow keys select the next or previous enabled segment, wrapping at either end. Left and Right follow the writing direction. Space and Enter activate the focused segment.

Each activation clicks the segment. Use `onClick` to update your view and pass the corresponding `checked` values back to the group. The buttons default to `type="button"` so selecting a view leaves a surrounding form unsubmitted.

## ARIA

- `role="radiogroup"` -- identifies the container as a group of mutually exclusive radio-like options
- `aria-label={label}` -- provides an accessible name for the group so screen readers announce its purpose

## References

- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
- WAI-ARIA Authoring Practices - Toolbar: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
