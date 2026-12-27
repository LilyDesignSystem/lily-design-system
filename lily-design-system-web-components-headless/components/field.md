# Field

A form field wrapper combining a `<label>`, the consumer's own form control (light-DOM children, left exactly where they are), optional helper text, and an optional validation error — all linked via generated ids. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-field>`

## Usage

From the Storybook story, `components/field.stories.ts`.

```html
<lily-field
  label="Email"
  description="We'll only use this to contact you about your account."
  required
  ><input type="email"
/></lily-field>
```

## Attributes

- `label` — REQUIRED. Visible label text.
- `description` — optional helper text, shown below the label.
- `error` — optional error message, shown below the field content.
- `error-prefix` — optional words read before the error ("Error:"), in a `field-error-prefix` span.
- `error-position` — "before" or "after" (default): where the error sits.
- `described-by` — optional ids of more text that describes the control, read after the description and the error.
- `required` — presence-based boolean; sets `data-required`. There is no asterisk; put native `required` on the control yourself.
- `required-text`, `optional-text` — optional words after the label of a required field, or of one that is not, read with the label.
- `input-id` — optional id of the consumer's control to link the label to; auto-generated if omitted. When auto-generated, and the consumer's first child element carries no id of its own, that generated id is also assigned to it — otherwise an auto-generated `for` would not actually reference anything. A composite (Combobox, SelectWithExtras and the rest) takes it through its own `input-id` instead, which Field sets when it has none, so its inner control is the one linked.

## References

- `components/field/index.md` (canonical contract)
- WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
- WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21

## Linking the field's words (tasks.md P96-T46)

Give the control the field's `input-id`; Field puts `{input-id}-description` and `{input-id}-error` first in its `aria-describedby`, keeping yours, and `aria-invalid="true"` while an error is shown (`lib/field-control.ts`, from `shared/`). The link follows a Lily input that renders after the field, and stops when the field is removed.
