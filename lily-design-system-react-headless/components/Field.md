# Field

A field component wraps a form control with its label, description, and error message, providing proper labelling via `for` attribute linking and accessible error announcements. It serves as a generic form field container that works with any input type -- text inputs, selects, textareas, checkboxes, and more.

The component auto-generates IDs for linking the label to its input and for associating description and error elements via ARIA attributes. There is no asterisk: `requiredText` and `optionalText` are your own words after the label, read with it.

## Implementation Notes

- Renders a `<div>` wrapper containing a `<label>`, consumer-provided children, optional description `<p>`, and optional error `<p>`
- Auto-generates a unique ID using `useId()` if `inputId` is not provided
- Derives `descId` and `errorId` from the field ID for ARIA linking
- The `<label>` uses `for={fieldId}` to link to the consumer's input element
- Renders no required marker of its own; `requiredText` (or `optionalText`) follows the label and is read with it
- The error paragraph is static text, not `role="alert"`: several fields failing at once would each interrupt a screen reader. The control names it through `aria-describedby`, and on submit the `error-summary` takes focus and is read
- Sets `data-required` attribute on the wrapper div when `required` is true

## Props

- `label`: string (required) -- visible label text
- `description`: string (default: undefined) -- helper text displayed below the label
- `error`: string (default: undefined) -- error message, after the control unless `errorPosition` is "before"
- `errorPrefix`: string (default: undefined) -- words read before the error, such as "Error:", in your language
- `errorPosition`: "before" | "after" (default: "after") -- where the error sits
- `describedBy`: string (default: undefined) -- more ids that describe the control, read after the description and the error
- `required`: boolean (default: false) -- whether the field is required; sets `data-required`. Put native `required` on the control yourself
- `requiredText`: string (default: undefined) -- your words after the label of a required field, such as "(required)"
- `optionalText`: string (default: undefined) -- your words after the label of a field that is not required, such as "(optional)"
- `as`: "div" | "fieldset" (default: "div") -- `"fieldset"` for a group of controls: the label is its `<legend>`, and the description and error describe the fieldset (not in Web Components: use `lily-fieldset`)
- `inputId`: string (default: undefined) -- ID of the input to link the label to; auto-generated if omitted
- `children`: ReactNode or `(f: { id, describedBy, invalid }) => ReactNode` (required) -- as a function it receives the id the label points at, the description and error ids shown (or undefined) and whether there is an error, as Svelte's children snippet does (tasks.md P96-T53); the form control (input, select, text-area-input, etc.). Give it the field's id (`inputId`); Field puts the description and error ids in its `aria-describedby`, before any of yours, and `aria-invalid="true"` while an error is shown, in the browser (tasks.md P96-T46)

## Usage

Pass the same ID to the field and its control. The field links the hint and error before paint. It keeps the control's other descriptions when the error clears or the control changes. The label and control must belong to the same document or shadow root.

```tsx
<Field
  label="Name"
  inputId="name-input"
  description="Enter full name"
>
  <input id="name-input" />
</Field>
```

For server-rendered forms, use the function child to include the links in the first HTML response. The field supplies the generated ID, the description IDs in reading order and the current error state.

```tsx
<Field
  label="Email"
  required
  description="We will send your receipt here."
  error="Enter an email address"
  errorPrefix="Error:"
>
  {({ id, describedBy, invalid }) => (
    <input
      id={id}
      type="email"
      required
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
    />
  )}
</Field>
```

## Keyboard Interactions

None -- this component is a passive container. Clicking the label focuses the associated input via the native `for` attribute behavior.

## ARIA

- `<label for={fieldId}>` -- links the visible label to the input element
- `aria-describedby` on the control -- the description and the error shown, then your own ids
- `aria-invalid="true"` on the control -- while an error is shown
- `data-required`, `data-invalid` -- data attributes on the wrapper for consumer CSS styling

## References

- WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
- WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21
