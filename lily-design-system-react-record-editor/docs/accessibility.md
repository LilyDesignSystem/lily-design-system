# Accessibility

WCAG 2.2 AAA is the target. This states what the editor does and what it costs.

## What it does

- **Real controls.** Native `<input>`, `<textarea>`, `<select>` and checkboxes in a `<fieldset>`, each with a
  `<label htmlFor>` (a `<legend>` for a set). Form submission, autofill, spellcheck and IME come from the platform.
- **Hints and errors are linked** with `aria-describedby`; an invalid control has `aria-invalid="true"`. The error
  sits between the label and the control, where it is read before the value.
- **One announcement per failure.** Errors are not live regions. An invalid Done moves focus to the first invalid
  control, which reads its label, its error and its hint once.
- **A real modal.** `RecordEditorDialog` is a `<dialog>` opened with `showModal()`: the page behind is inert, Tab
  stays inside, the heading names it. Focus starts on the first field and returns to the opener, or to the
  caller's fallback when the opener is gone (a removed item).
- **Busy keeps focus.** During a write the buttons are `aria-disabled`: a screen reader says "dimmed" or
  "unavailable", and focus does not jump to `<body>` as it would from a `disabled` button.
- **Nested widgets come first.** The form handles no Escape; a combobox or date picker inside that prevents its
  Escape keeps the dialog open.

## What it costs

- **The dialog does not close itself.** If the caller ignores `onRequestClose`, Escape does nothing. That is the
  point (the caller may need to ask first, or refuse during a write), but a caller must handle it.
- **No error summary.** The form links each error to its control; a long form may also want an `error-summary` from
  the result's `errors`, which the caller renders.
- **Custom fields are the caller's.** A `list` or `custom` field is drawn by the caller's `renderCustom`, which must put the
  given `id` and `describedBy` on its control for the label, hint and error to reach it.
- **Side placement is CSS.** `data-placement="side"` is a hook; the caller's CSS makes the panel, and keeps it
  reflowing at 320px.
