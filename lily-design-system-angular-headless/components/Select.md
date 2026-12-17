# Select

a dropdown select element for choosing one option

This is the Angular headless implementation. See `components/select/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-select></lily-select>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, Select, LilyFormControl];
```

```html
<lily-select formControlName="answer"></lily-select>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `Select.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Select.spec.ts` — vitest + TestBed render test
