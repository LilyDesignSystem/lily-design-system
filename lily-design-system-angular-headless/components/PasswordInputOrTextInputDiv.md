# PasswordInputOrTextInputDiv

an input for entering a password <input type="password"> or text <input type="text"> with show/hide toggle

This is the Angular headless implementation. See `components/password-input-or-text-input-div/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-password-input-or-text-input-div
  label="Password"
  toggleLabel="Show password"
  [(value)]="password"
/>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, PasswordInputOrTextInputDiv, LilyFormControl];
```

```html
<lily-password-input-or-text-input-div
  formControlName="answer"
></lily-password-input-or-text-input-div>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `PasswordInputOrTextInputDiv.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `PasswordInputOrTextInputDiv.spec.ts` — vitest + TestBed render test
