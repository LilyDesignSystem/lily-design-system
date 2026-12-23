# Combobox

a text input combined with a dropdown list for filtering options

This is the Angular headless implementation. See `components/combobox/index.md`
in the canonical repo root for the cross-framework documentation.

Use `[form]="formId"` to associate the named control with an external form. When that ID changes, only the new form resets the control to its initial state. A reset also closes the list and restores both the text and the submitted selection.

## Selector

```html
<lily-combobox
  label="Fruit"
  name="fruit"
  [(value)]="text"
  [(selectedValue)]="fruit"
>
  <div
    role="option"
    data-value="apple"
  >
    Apple
  </div>
  <div
    role="option"
    data-value="pear"
  >
    Pear
  </div>
</lily-combobox>
```

## Field wiring

- `describedBy`: string (optional) -- ids for `aria-describedby` on the inner `<input>`, such as a field's description and error; attributes on the host cannot reach the input (tasks.md P96-T17).
- `invalid`: boolean (default `false`) -- `aria-invalid="true"` on the inner `<input>` while an error is shown.

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, Combobox, LilyFormControl];
```

```html
<lily-combobox
  label="Fruit"
  formControlName="answer"
>
  <div
    role="option"
    data-value="apple"
  >
    Apple
  </div>
  <div
    role="option"
    data-value="pear"
  >
    Pear
  </div>
</lily-combobox>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `Combobox.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Combobox.spec.ts` — vitest + TestBed render test

## Form value (tasks.md P96-T45)

Inputs `name`, `form`, `inputId` and the model `[(selectedValue)]`: the chosen option's `data-value` (else its text), cleared when the person types (`(selected)` stays the event of choosing); a hidden input sends it, never the words in the field, and a form reset puts the text and the selection back.
