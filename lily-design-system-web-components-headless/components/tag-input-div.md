# TagInputDiv

A group holding the consumer's tags and a text field that adds to them. Pressing Enter with a non-empty trimmed value fires a bubbling, composed "lily-add" CustomEvent<{ value: string }> and clears the field, matching the framework ports' `onadd` callback. The event is cancelable: `preventDefault()` rejects the tag and the field keeps the text (`onadd` returning false, tasks.md P96-T16). The tags are the consumer's: it keeps the collection and renders it as children, with its own remove buttons.

- Element: `<lily-tag-input-div>`

## Usage

From the Storybook story, `components/tag-input-div.stories.ts`.

```html
<lily-tag-input-div label="Add a skill"></lily-tag-input-div>
```

## Attributes

- `label` — REQUIRED. Accessible name of the group and the field, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `disabled`, `required` — presence-based booleans, on the field.
- `placeholder`, `name` — on the field.

## Properties

- `parse` — `(text: string) => string[]`, optional. It splits text into tags, such as on commas and line breaks. Enter then adds every tag, and a paste that splits into more than one adds them all; rejected tags stay in the field.
- `inputAttributes` — an object of attributes, optional: more attributes for the inner field, such as `id`, `autocomplete`, `maxlength`, `inputmode` or `aria-describedby`. The attributes the host sets stay the component's.

## Keyboard

- `Enter` — when non-empty (trimmed), fires "lily-add" and clears the field
- (unless a listener called preventDefault() on it). With
- no text it stays a normal Enter, which submits a surrounding form. During an
- IME composition it confirms the composition, so it adds nothing.

## References

- `components/tag-input-div/index.md` (canonical contract)
- WAI-ARIA textbox role (implicit via input type="text"): https://www.w3.org/TR/wai-aria-1.2/#textbox
