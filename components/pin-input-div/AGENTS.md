# PinInputDiv

## Metadata

- Component: pin-input-div
- PascalCase: PinInputDiv
- Description: a series of single-digit inputs for entering a PIN or OTP code
- Purpose: Collects a short code one character per box, such as a PIN.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .pin-input-div
- Interactive: yes

## Key Behaviors

- Renders as `<div role="group">` containing individual single-digit `<input>` elements
- Uses reactive state for internal digits array and two-way binding for combined value
- Auto-focuses next input on digit entry
- Backspace in empty input moves focus to previous input
- ArrowLeft/ArrowRight navigate between inputs
- Only accepts numeric characters (0-9)
- `inputmode="numeric"` ensures numeric keyboard on mobile devices
- `maxlength="1"` restricts each input to a single character

## ARIA

- `role="group"` with `aria-label` on the container
- Each input's `aria-label` comes from the optional `digitLabel(position, length)` (e.g. "Digit 1 of 4"); without it each input is named by `label` — no English default
- `inputmode="numeric"` for numeric keyboard on mobile

## Keyboard

- Digit entry: enters value and auto-focuses next input
- Backspace: clears current or moves to previous input
- ArrowLeft: focuses previous input
- ArrowRight: focuses next input
- Right-to-left (the computed `direction`): ArrowLeft and ArrowRight swap
- Tab: standard tab navigation in/out of the group

## Props

- `label`: string (optional when `aria-labelledby` names the group; tasks.md P85-T24) -- accessible label for the group via aria-label
- `length`: number (default: 4) -- number of digit inputs
- `digitLabel`: (position: number, length: number) => string (optional) -- each input's accessible name; defaults to `label`
- `value`: string (default: "") -- bindable combined string of all digits
- `name`, `form`: string (optional) -- a form then submits the whole code, from a hidden field inside the group (tasks.md P103-T8). In HTML and Alpine, put your own `<input type="hidden" name="…">` in the group; Nunjucks already names each box.
- `disabled`: boolean (default: false) -- disables all inputs
- `...restProps`: Any additional HTML attributes on the group div

## Acceptance Criteria

- [ ] Renders <div> element with class="pin-input-div"
- [ ] Has aria-label attribute
- [ ] Has role="group"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .pin-input-div in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/pin-input-div.html
- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
