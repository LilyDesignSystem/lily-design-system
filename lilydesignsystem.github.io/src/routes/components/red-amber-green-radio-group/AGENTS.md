# RedAmberGreenRadioGroup

## Metadata

- Component: red-amber-green-radio-group
- PascalCase: RedAmberGreenRadioGroup
- Description: a fieldset radio group for selecting a red/amber/green status
- Purpose: Asks for a red, amber or green status. The meaning is in words, never colour alone.
- Status: experimental — new (2026-11-15), implemented and unit-tested in every headless library; not yet exercised in a composed flow
- HTML tag: <fieldset>
- CSS class: .red-amber-green-radio-group
- Interactive: no

## Composition

- Pattern: RadioGroup/RadioInput
- Children: red-amber-green-radio-input

## Companion

- red-amber-green-view

## Key Behaviors

- Renders a `<fieldset>` with `role="radiogroup"`, named by `aria-label`
- The consumer supplies the `RedAmberGreenRadioInput` children, one per value (`red`, `amber`, `green`), in the order they choose
- Selection, keyboard, form submission and form reset are the native radios'
- A `disabled` attribute on the fieldset (through rest props) disables every radio in it
- Spreads `...restProps` onto the fieldset

## ARIA

- `role="radiogroup"` -- on the `<fieldset>`, identifies the group as a set of radio buttons
- `aria-label={label}` -- the group's accessible name

## Keyboard

- Tab: focus the checked radio, or the first if none is checked
- ArrowDown / ArrowRight: move to and check the next radio
- ArrowUp / ArrowLeft: move to and check the previous radio
- Space: check the focused radio

## Props

- `label`: string (optional when a `<legend>` written inside or `aria-labelledby` names the group; tasks.md P85-T24) -- accessible name for the group, applied via `aria-label`
- `children`: slot (required) -- the `RedAmberGreenRadioInput` elements
- `...restProps`: any additional HTML attributes spread onto the fieldset

## Acceptance Criteria

- [ ] Renders <fieldset> element with class="red-amber-green-radio-group" and role="radiogroup"
- [ ] Has aria-label attribute
- [ ] Renders the consumer's radios and no option text of its own
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .red-amber-green-radio-group in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/red-amber-green-radio-group.html
- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
- Traffic Light Rating System: https://en.wikipedia.org/wiki/Traffic_light_rating_system
