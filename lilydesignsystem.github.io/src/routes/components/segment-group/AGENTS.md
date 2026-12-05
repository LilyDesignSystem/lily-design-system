# SegmentGroup

## Metadata

- Component: segment-group
- PascalCase: SegmentGroup
- Description: a group of mutually exclusive segment options
- Purpose: Switches between a few related views or modes, one active at a time.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .segment-group
- Interactive: yes

## Composition

- Pattern: Group/GroupItem
- Children: segment-group-item

## Key Behaviors

- Renders a `<div>` element with `role="radiogroup"` for ARIA semantics
- The `aria-label` attribute provides an accessible name for the group
- Consumer provides segment button children, each with `role="radio"` and `aria-checked`
- Consumer is responsible for managing selection state (toggling `aria-checked` on children)
- Spreads `restProps` onto the div for consumer customization

## ARIA

- `role="radiogroup"` -- identifies the container as a group of mutually exclusive radio-like options
- `aria-label={label}` -- provides an accessible name for the group so screen readers announce its purpose

## Keyboard

- Tab: Moves focus into the segment group
- Arrow keys: Move to the next or previous segment and check it, wrapping, swapped in right-to-left; each change clicks the segment, which is how the consumer hears of it
- Space / Enter: Check the focused segment

## Props

- `label`: string (required) -- accessible label for the segment group, applied via `aria-label`
- `children`: slot (required) -- segment button elements to render inside the group
- `...restProps`: unknown -- additional attributes spread onto the `<div>` element
- Wrapping (fixed): the arrow keys wrap from either end to the other.

## Acceptance Criteria

- [ ] Renders <div> element with class="segment-group"
- [ ] Has aria-label attribute
- [ ] Has role="radiogroup"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .segment-group in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/segment-group.html
- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
- WAI-ARIA Authoring Practices - Toolbar: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
