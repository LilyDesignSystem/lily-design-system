# SegmentGroupItem

One selectable segment inside a SegmentGroup, following the WAI-ARIA Radio Group pattern's item shape (role="radio" on a real `<button>`).

- Element: `<lily-segment-group-item>`

## Usage

From the Storybook story, `components/segment-group-item.stories.ts`.

```html
<lily-segment-group-item
  value="day"
  checked
  >Day</lily-segment-group-item
>
```

## Attributes

- `checked` — presence-based boolean; reflected to aria-checked and roving tabindex. The consumer owns selection state (this component does not toggle itself on click — SegmentGroup's contract says the consumer manages `aria-checked` on children).
- `value` — exposed as data-value for CSS/JS.
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<button>`.

## Keyboard

Tab focuses the checked segment (roving tabindex); Enter or Space activates via native `<button>` behaviour. Arrow-key navigation between segments is the parent SegmentGroup's/consumer's concern.

## References

- `components/segment-group-item/index.md` (canonical contract)
- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
