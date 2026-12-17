# Field

A form field wrapper that combines a label, description, and error message with proper labelling via the for attribute and accessible error announcements. Works with any input type: text inputs, selects, textareas, checkboxes, and more. Auto-generates IDs for linking the label to its input and for associating description and error elements via ARIA attributes.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Visible label text.
- `description` — string, default undefined. Helper text displayed below the label.
- `error` — string, default undefined. Error message displayed below the input.
- `required` — boolean, default false. Adds a visual asterisk (hidden from screen readers).
- `inputId` — string, default undefined. ID of the input to link the label to; auto-generated if omitted.
- `children` — JSX.Element, required. Form control (input, select, text-area-input, etc.).
- `...restProps` — additional HTML attributes spread onto the outer `<div>`.

## Usage

```tsx
<Field label="Name">
  <input id="name-input" />
</Field>
```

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

## Keyboard

- None — passive container; clicking the label focuses the associated input via native for attribute

## Accessibility

- `<label htmlFor={fieldId}>` links the visible label to the input element
- role="alert" on the error paragraph announces errors to screen readers
- aria-hidden="true" on the required asterisk prevents screen reader noise
- data-required attribute on wrapper for consumer CSS styling

## Internationalization

- The label, description, and error props accept any string; consumers provide localized text

## References

- WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
- WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21

## Linking the field's words (tasks.md P96-T46)

Give the control the field's `inputId`; Field puts the description and error ids first in its `aria-describedby`, keeping yours, and `aria-invalid="true"` while an error is shown (`field-control.ts`, from `shared/`).
