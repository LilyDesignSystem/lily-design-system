# MeasurementInstanceInput

an input for entering a measurement value and unit

This is the Angular headless implementation. See `components/measurement-instance-input/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-measurement-instance-input></lily-measurement-instance-input>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, MeasurementInstanceInput, LilyFormControl];
```

```html
<lily-measurement-instance-input formControlName="answer"></lily-measurement-instance-input>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `MeasurementInstanceInput.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `MeasurementInstanceInput.spec.ts` — vitest + TestBed render test
