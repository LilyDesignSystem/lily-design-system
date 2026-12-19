# TagInputDiv

TagInputDiv is a headless text input for adding tags to a collection. When the user types a value and presses Enter, the component calls the `onadd` callback with the trimmed text and automatically clears the input, providing a streamlined tag entry experience.

This component is commonly used alongside TagGroup to build tag management interfaces, such as adding skills to a profile, keywords to an article, or labels to an issue tracker. The input value is bindable, allowing the consumer to read or control the current text.

## Implementation Notes

- Renders a `<div role="group">` holding the consumer's tags and a native `<input type="text">`
- Uses `aria-label` for accessible identification
- Handles Enter key via an `onkeydown` handler that calls `onadd` with the trimmed value and resets the input
- Two-way binding of `value` with `v-model`
- Supports `disabled` state to prevent interaction
- Spreads `restProps` onto the root `<div>` for consumer customization

## Props

- `label`: string (required) -- accessible name for the input via `aria-label`
- `value`: string (default: `""`) -- current input text; bindable with `v-model`
- `onadd`: `(value: string) => void | boolean` (optional) -- callback fired when Enter is pressed with a non-empty trimmed value, before the `add` event. Return `false` to reject the tag: the field keeps the text instead of clearing (tasks.md P96-T16). The `add` event still fires; an event cannot answer back, so a rejection needs this callback
- `disabled`: boolean (default: `false`) -- whether the field is disabled
- `placeholder`, `name`, `required` -- set on the field
- `inputAttributes`: object (optional) -- more attributes for the inner field, such as `id`, `autocomplete`, `maxlength`, `inputmode` or `aria-describedby`
- `parse`: `(text: string) => string[]` (optional) -- splits text into tags, such as on commas and line breaks. Enter then adds every tag, and a paste that splits into more than one adds them all; rejected tags stay in the field
- `children`: slot (optional) -- the tags so far, rendered before the field
- `...restProps`: unknown -- additional attributes spread onto the root `<div>`

## Usage

```vue
<TagInputDiv label="Add tag" v-model="value" @add="(tag) => tags.push(tag)" />
```

## Keyboard Interactions

- Enter: When the input has a non-empty trimmed value, prevents default form submission, calls `onadd` with the trimmed value, and clears the input

## ARIA

- `aria-label={label}` -- provides an accessible name for the text input

## References

- WAI-ARIA textbox role (implicit via input type="text"): https://www.w3.org/TR/wai-aria-1.2/#textbox
