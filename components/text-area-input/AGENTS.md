# TextAreaInput

## Metadata

- Component: text-area-input
- PascalCase: TextAreaInput
- Description: a multi-line text input area
- Purpose: Collects free text that may run to several lines, such as a message or a note, where a single-line input would hide what the user has written.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <textarea>
- CSS class: .text-area-input
- Interactive: yes

## Key Behaviors

- Renders a single `<textarea>` element with no wrapper
- Uses `aria-label` for accessible naming instead of a visible `<label>` element
- Supports two-way binding on the `value` prop
- The `rows` prop controls the visible height of the text area
- Spreads `restProps` onto the text-area-input element for consumer extensibility

## ARIA

- `aria-label={label}` -- provides an accessible name for the text-area-input since there is no visible `<label>` element

## Keyboard

- Tab: Moves focus to and from the text-area-input (native browser behavior)
- All standard text editing keys function normally within the text-area-input (native browser behavior)
- Enter: Inserts a new line (does not submit forms, unlike single-line inputs)

## Props

- `label`: string (optional when a visible `<label for>`, a wrapping `<label>` or `aria-labelledby` names it; tasks.md P85-T24) -- accessible name applied via `aria-label`
- `value`: string (default: "") -- bindable text content of the text-area-input
- `rows`: number (default: undefined) -- number of visible text rows (browser default if unset)
- `required`: boolean (default: false) -- whether the text-area-input is required for form submission
- `disabled`: boolean (default: false) -- whether the text-area-input is disabled
- `autoResize`: boolean (default: false) -- grow and shrink with the text: the height is fitted on each change and when the width changes, and `rows` is the floor (not CSS `field-sizing: content`, which ignores `rows` and shrinks an unsized field to its text, in all three engines); sets `data-auto-resize`. A field that grew with pasted lines shrinks back to one row when they are deleted with Backspace (`browser-tests/text-area-auto-resize.browser.ts`, every engine; tasks.md P87-T16, P96-T26). Svelte first
- `...restProps`: unknown -- additional attributes spread onto the text-area-input element

## Acceptance Criteria

- [ ] Renders <textarea> element with class="text-area-input"
- [ ] Has aria-label attribute
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .text-area-input in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/text-area-input.html
- MDN text-area-input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/text-area-input
