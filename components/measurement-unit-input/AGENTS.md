# MeasurementUnitInput

## Metadata

- Component: measurement-unit-input
- PascalCase: MeasurementUnitInput
- Description: an input for selecting a measurement unit
- Purpose: Records the unit of a measurement, such as kg or cm.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <input>
- CSS class: .measurement-unit-input
- Interactive: no

## Companion

- measurement-unit-view

## Key Behaviors

- Uses `<input type="text">` with `aria-label` for accessible naming
- A measurement unit is a standard quantity (e.g., "kg", "lb", "cm", "inch")
- Bindable `value` prop for two-way data binding via two-way binding
- Supports `required` and `disabled` HTML attributes
- Spreads `...restProps` on the root `<input>` element
- All text content comes through props for internationalization

## ARIA

- `aria-label` -- set from the `label` prop to provide an accessible name

## Keyboard

- Native `<input type="text">` keyboard behavior (typing, selection, clipboard)

## Props

- `label`: string (optional when a visible `<label for>`, a wrapping `<label>` or `aria-labelledby` names it; tasks.md P85-T24) -- accessible name via `aria-label`
- `value`: string (default: "", bindable) -- bindable measurement unit value
- `required`: boolean (default: false) -- whether the field is required
- `disabled`: boolean (default: false) -- whether the field is disabled
- `...restProps`: Any additional HTML attributes passed to the `<input>` element

## Acceptance Criteria

- [ ] Renders <input> element with class="measurement-unit-input"
- [ ] Has aria-label attribute
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .measurement-unit-input in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/measurement-unit-input.html
