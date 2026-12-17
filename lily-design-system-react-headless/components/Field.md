# Field

A field component wraps a form control with its label, description, and error message, providing proper labelling via `for` attribute linking and accessible error announcements. It serves as a generic form field container that works with any input type -- text inputs, selects, textareas, checkboxes, and more.

The component auto-generates IDs for linking the label to its input and for associating description and error elements via ARIA attributes. A visual required indicator (asterisk) is rendered when `required` is true, hidden from screen readers with `aria-hidden`.

## Implementation Notes

- Renders a `<div>` wrapper containing a `<label>`, consumer-provided children, optional description `<p>`, and optional error `<p>`
- Auto-generates a unique ID using `useMemo()` if `inputId` is not provided
- Derives `descId` and `errorId` from the field ID for ARIA linking
- The `<label>` uses `for={fieldId}` to link to the consumer's input element
- Required indicator asterisk uses `aria-hidden="true"` to avoid screen reader noise
- Error paragraph uses `role="alert"` for live announcement
- Sets `data-required` attribute on the wrapper div when `required` is true

## Props

- `label`: string (required) -- visible label text
- `description`: string (default: undefined) -- helper text displayed below the label
- `error`: string (default: undefined) -- error message displayed below the input
- `required`: boolean (default: false) -- whether the field is required, adds a visual asterisk
- `inputId`: string (default: undefined) -- ID of the input to link the label to; auto-generated if omitted
- `errorPrefix`: string (optional) -- words read before the error ("Error:", "Gwall:"), in a `field-error-prefix` span inside the `field-error` paragraph, for the consumer's CSS to hide visually (tasks.md P96-T53)
- `children`: ReactNode or `(f: { id, describedBy, invalid }) => ReactNode` (required) -- as a function it receives the id the label points at, the description and error ids shown (or undefined) and whether there is an error, as Svelte's children snippet does (tasks.md P96-T53); the form control (input, select, text-area-input, etc.). Give it the field's id (`inputId`); Field puts the description and error ids in its `aria-describedby`, before any of yours, and `aria-invalid="true"` while an error is shown, in the browser (tasks.md P96-T46)

## Usage

```tsx
<Field
  label="Name"
  description="Enter full name"
>
  <input id="name-input" />
</Field>
```

```tsx
<Field
  label="Email"
  required
  error="Email is required"
>
  <input
    id="email-input"
    type="email"
  />
</Field>
```

## Keyboard Interactions

None -- this component is a passive container. Clicking the label focuses the associated input via the native `for` attribute behavior.

## ARIA

- `<label for={fieldId}>` -- links the visible label to the input element
- `role="alert"` -- on the error paragraph, announces the error message to screen readers
- `aria-hidden="true"` -- on the required asterisk, prevents screen readers from reading the decorative indicator
- `data-required` -- data attribute on the wrapper for consumer CSS styling

## References

- WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
- WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21
