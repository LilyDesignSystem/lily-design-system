# SwitchButton

a toggle switch for turning a setting on or off

This is the Angular headless implementation. See `components/switch-button/index.md`
in the canonical repo root for the cross-framework documentation.

Use `[form]="formId"` to associate the named control with an external form. When that ID changes, only the new form resets the control to its initial state.

## Selector

```html
<lily-switch-button
  label="Email updates"
  name="updates"
  [(checked)]="updates"
  >Email updates</lily-switch-button
>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, SwitchButton, LilyFormControl];
```

```html
<lily-switch-button
  label="Email updates"
  formControlName="enabled"
  >Email updates</lily-switch-button
>
```

The form value is the component's `checked` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `SwitchButton.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `SwitchButton.spec.ts` — vitest + TestBed render test

## Form value (tasks.md P96-T45)

Inputs `name`, `value` (default `"on"`) and `form`: a hidden input inside the button sends `name=value` while the switch is on, nothing while it is off or disabled, and a form reset puts `[(checked)]` back to its first value.
