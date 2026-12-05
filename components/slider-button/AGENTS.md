# SliderButton

## Metadata

- Component: slider-button
- PascalCase: SliderButton
- Description: a button with a slider that the user needs to slide to confirm
- Purpose: Confirms an action by sliding, to avoid accidental taps.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <button>
- CSS class: .slider-button
- Interactive: yes

## Key Behaviors

- Uses `<button>` element for semantic button behavior
- Internal slider track requires drag-to-confirm interaction
- Activates only when slider reaches 100%
- Resets slider position if released before completion

## ARIA

- `role="slider"` on the `<button>`
- `aria-label` -- describes the confirmation action
- `aria-valuenow` -- current slider position percentage

## Keyboard

- Tab: Focus the slider button
- Arrow Right: Move slider toward completion
- Arrow Left: Move slider toward start
- Right-to-left (the computed `direction`): Arrow Left and Arrow Right swap
- Enter: Activate immediately (accessibility fallback)

## Props

- `label`: string (required) -- accessible label describing the confirmation action
- `disabled`: boolean (default: false) -- whether the slider button is disabled
- `onconfirm`: callback (optional) -- handler called when slider completes
- `children`: slot -- button label content
- `...restProps`: Any additional HTML attributes

## Acceptance Criteria

- [ ] Renders <button> element with class="slider-button"
- [ ] Has aria-label attribute
- [ ] Slider interaction triggers onconfirm at completion
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .slider-button in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/slider-button.html
