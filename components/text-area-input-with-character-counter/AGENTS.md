# TextAreaInputWithCharacterCounter

## Metadata

- Component: text-area-input-with-character-counter
- PascalCase: TextAreaInputWithCharacterCounter
- Description: a multi-line text area input with a caption below that is a character counter "[number] of [maximum] characters"
- Purpose: Collects several lines of text and counts the characters against a limit.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .text-area-input-with-character-counter
- Interactive: yes

## Key Behaviors

- Renders a wrapper `<div>` containing a `<textarea>` and a character counter caption
- The character counter displays "[number] of [maximum] characters" below the text-area-input
- The counter updates reactively as the user types
- Uses `aria-describedby` to link the text-area-input to the counter for screen readers
- Supports two-way binding on the `value` prop
- The counter's visible text is `aria-hidden`; a visually hidden `role="status"` takes the same text once typing pauses (`announceDelay`, default 1000 ms), so a run of keystrokes is announced once, as GOV.UK's character count does
- Spreads `restProps` onto the wrapper `<div>` for consumer extensibility

## ARIA

- `aria-label={label}` -- provides an accessible name for the text-area-input
- `aria-describedby` -- links the text-area-input to the character counter
- `role="status"` -- on a visually hidden span in the counter, updated only after a pause in typing; the visible count is `aria-hidden`

## Keyboard

- Tab: Moves focus to and from the text-area-input (native browser behavior)
- Standard text-area-input keyboard interactions (native browser behavior)

## Props

- `label`: string (optional when a `<label for>` (through `inputId`) or `labelledBy` names the control; tasks.md P85-T24) -- accessible name for the text-area-input via `aria-label`
- `labelledBy`: string (optional) -- the id of a visible label that is not a `<label>` (a heading, a legend), set as `aria-labelledby` on the inner control; an `aria-labelledby` passed through the rest props lands on the root (tasks.md P85-T24; Svelte so far).
- `value`: string (default: "") -- bindable text-area-input value
- `maxLength`: number (required) -- maximum number of characters allowed
- `counterTemplate`: string (default: "{count} of {max} characters") -- template for the counter text; `{count}` and `{max}` are replaced with actual values
- `announceDelay`: number (default: 1000) -- milliseconds of quiet before the counter's status takes the new count
- `rows`: number (optional) -- number of visible text rows
- `placeholder`: string (optional) -- placeholder text for the text-area-input
- `required`: boolean (default: false) -- whether the text-area-input is required
- `disabled`: boolean (default: false) -- whether the text-area-input is disabled
- `name`, `form`: string (optional) -- put on the inner control, so a form submits what was typed (tasks.md P96-T58).
- `...restProps`: unknown -- additional attributes spread onto the wrapper `<div>`

## Acceptance Criteria

- [ ] Renders <div> element with class="text-area-input-with-character-counter"
- [ ] Contains <textarea> with aria-label and aria-describedby
- [ ] Contains a counter whose status is announced once typing pauses
- [ ] Counter displays "[number] of [maximum] characters"
- [ ] Counter updates reactively as user types
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .text-area-input-with-character-counter in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/text-area-input-with-character-counter.html
- MDN text-area-input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/text-area-input
