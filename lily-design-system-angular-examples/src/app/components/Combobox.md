# Combobox

a text input combined with a dropdown list for filtering options

This is the Angular headless implementation. See `components/combobox/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-combobox></lily-combobox>
```

## Field wiring

- `describedBy`: string (optional) -- ids for `aria-describedby` on the inner `<input>`, such as a field's description and error; attributes on the host cannot reach the input (tasks.md P96-T17).
- `invalid`: boolean (default `false`) -- `aria-invalid="true"` on the inner `<input>` while an error is shown.

## Files

- `Combobox.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Combobox.spec.ts` — vitest + TestBed render test

## Form value (tasks.md P96-T45)

Inputs `name`, `form`, `inputId` and the model `[(selectedValue)]`: the chosen option's `data-value` (else its text), cleared when the person types (`(selected)` stays the event of choosing); a hidden input sends it, never the words in the field, and a form reset puts the text and the selection back.
