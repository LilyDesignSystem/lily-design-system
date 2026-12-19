# TagInputDiv

## Metadata

- Component: tag-input-div
- PascalCase: TagInputDiv
- Description: an input for adding and removing tags
- Purpose: Lets people add and remove tags by typing.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .tag-input-div
- Interactive: yes

## Key Behaviors

- Renders a `<div role="group">` holding the consumer's tags and a native `<input type="text" class="tag-input-div-field">`
- The consumer keeps the tags and renders them as children, with their remove buttons; the component never holds the list
- Uses `aria-label` on both the group and the field
- Handles Enter via a `keydown` handler that calls `onadd` with the trimmed value and clears the field. With no text it stays a normal Enter, which submits a surrounding form; during an IME composition it confirms the composition
- Supports two-way binding on the `value` prop
- Sets `disabled`, `placeholder`, `name` and `required` on the field
- Spreads `restProps` onto the root `<div>` for consumer customization

## ARIA

- `role="group"` with `aria-label={label}` -- names the tags and the field together
- `aria-label={label}` -- names the text field

## Keyboard

- Enter: When the field has a non-empty trimmed value, prevents default form submission, calls `onadd` with the trimmed value, and clears the field. With no text it stays a normal Enter. During an IME composition it confirms the composition

## Props

- `label`: string (optional when `aria-labelledby` names the group; tasks.md P85-T24) -- accessible name for the group and the field via `aria-label`
- `value`: string (default: `""`) -- current field text; bindable with two-way `value` binding
- `onadd`: `(value: string) => void | boolean` (optional) -- callback fired when Enter is pressed with a non-empty trimmed value (Vue: the `add` event; Angular: the `added` output; Web Components: `lily-add`; HTML and Nunjucks: `tag-input-div-add`). Return `false` to reject the tag: the field keeps the text instead of clearing, so the draft survives the rejection; with `parse`, Enter or a paste of several tags leaves only the rejected ones in the field, each followed by the separator that followed it, so a retry adds no tag twice (tasks.md P96-T16, P96-T64). React and Solid: `onAdd` returning `false` (no `onChange("")`); Vue: an `onadd` callback prop returning `false` (the `add` event still fires); Angular: a `canAdd` input returning `false` (no `added`); Blazor: a `CanAdd` `Func<string, bool>` returning `false` (no `OnAdd`); Web Components, HTML and Nunjucks: `preventDefault()` on the cancelable add event; Alpine: `lilyTagInputDiv(tags, { onadd })` returning `false` (P96-T38).
- `disabled`: boolean (default: `false`) -- whether the field is disabled
- `placeholder`: string (optional) -- the field's placeholder
- `name`: string (optional) -- the field's name
- `required`: boolean (default: `false`) -- whether the field is required
- `inputAttributes`: HTML input attributes (optional) -- more attributes for the inner field, such as `id`, `autocomplete`, `maxlength`, `inputmode` or `aria-describedby`; its keydown and paste handlers stay the component's (tasks.md P85-T9). Angular and Web Components (a property) take attribute names, and the attributes the other props set stay the component's; Blazor: `InputAttributes`. HTML, Nunjucks and Alpine.js: write them on the field
- `parse`: `(text: string) => string[]` (optional) -- splits text into tags, such as on commas and line breaks; each item is trimmed and blanks are dropped. With it, Enter adds every tag in the field, and a paste that splits into more than one tag adds them all instead of inserting the text (a paste of one stays a paste). Without it, nothing is split (tasks.md P85-T9). A property in Web Components, `Parse` in Blazor, where a paste of one is put back by script once .NET has answered; not in HTML, Nunjucks or Alpine.js yet
- `children`: slot (optional) -- the tags so far, rendered before the field
- `...restProps`: unknown -- additional attributes spread onto the root `<div>`

## Acceptance Criteria

- [ ] Renders <div> element with class="tag-input-div"
- [ ] Has aria-label attribute
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .tag-input-div in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/tag-input-div.html
- WAI-ARIA textbox role (implicit via input type="text"): https://www.w3.org/TR/wai-aria-1.2/#textbox
