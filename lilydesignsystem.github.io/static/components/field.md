# Field

A field component wraps a form control with its label, description, and error message, providing proper labelling via `for` attribute linking and accessible error announcements. It serves as a generic form field container that works with any input type -- text inputs, selects, textareas, checkboxes, and more.

**Status:** stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.

The component auto-generates IDs for linking the label to its input and for associating description and error elements via ARIA attributes. There is no asterisk: `requiredText` and `optionalText` are your own words after the label, read with it.

## Implementation Notes

- Renders a `<div>` wrapper containing a `<label>`, consumer-provided children, optional description `<p>`, and optional error `<p>`
- Auto-generates a unique ID using derived value if `inputId` is not provided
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
- `children`: slot (required) -- form control (input, select, text-area-input, etc.). Give it the field's id; Field puts the description and error ids in its `aria-describedby`, merged with yours, and `aria-invalid="true"` while an error is shown (every web catalog, tasks.md P96-T46; in HTML, Alpine and Nunjucks the field reads its own markup: the control its `<label for>` names, and each `.field-description` and `.field-error` with an id that is not hidden)

## Usage

Text input with description hint:

```html
<Field
  label="Full name"
  description="Enter your first and last name"
  required
>
  <TextInput
    label="Full name"
    value="{fullName}"
    required
  />
</Field>
```

Email field with validation error:

```html
<Field
  label="Email address"
  required
  error="{emailError}"
>
  <EmailInput
    label="Email address"
    value="{email}"
    required
  />
</Field>
```

Optional field with helper text:

```html
<Field
  label="Notes"
  description="Any additional information (optional)"
>
  <TextAreaInput
    label="Notes"
    value="{notes}"
  />
</Field>
```

## Keyboard Interactions

None -- this component is a passive container. Clicking the label focuses the associated input via the native `for` attribute behavior.

## ARIA

- `<label for={fieldId}>` -- links the visible label to the input element
- `aria-describedby` on the control -- the description and the error shown, then your own ids
- `aria-invalid="true"` on the control -- while an error is shown
- `data-required`, `data-invalid` -- data attributes on the wrapper for consumer CSS styling

## When to Use

- Use to wrap a form input with its label, hint text, and error message.
- Use as the standard pattern for every form input inside a Form.
- Use when you need automatic ID generation and proper `<label for>` linking without manual wiring.
- Use with any input type: text inputs, selects, textareas, checkboxes, and more.

## When Not to Use

- Do not use a plain Field for groups of related inputs -- use `as="fieldset"`, or Fieldset with a legend.
- Do not use for standalone labels without inputs.
- Do not use when a form control already has its own integrated label mechanism (such as DateField).

## Headless

This headless component provides a `<div>` wrapper with a `<label>` linked via `for` attribute, optional description and error `<p>` elements with ARIA linking, and your own words for a required or optional field. The consumer provides all visual styling for the label, input, description, error display, and required indicator.

## Styles

The consumer provides all CSS styling. The component renders with a `.field` class for targeting. No default styles are included — this is a fully headless component.

## Testing

- Verify the component renders a `<div>` element with class `field`
- Verify the error has no `role="alert"`, and the control's `aria-describedby` names it
- Verify pass-through attributes are applied

## Advice

- **Designers**: Position the label above or beside the input consistently across all fields. Use a subtle style for description text and a prominent style for error messages.
- **Developers**: Pass the auto-generated or custom `inputId` to your input component's `id` attribute so the `<label for>` linking works. Use the `error` prop to conditionally show validation messages.

## Composition

Field composes with Label, input components (TextInput, Select, etc.), ErrorMessage, and Hint following the Form/Field/Input pattern. Field wraps a label, the consumer's input, an optional description, and an optional error message. Use inside a Form and group related Fields with Fieldset.

## Related components

- `form` — a form element for collecting and submitting user data
- `fieldset` — a group of related form fields with a legend
- `input` — a generic HTML input element
- `label` — a label associated with a form input

## Known limitations

None known.

## References

- WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
- WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21

---

Lily™ and Lily Design System™ are trademarks.
