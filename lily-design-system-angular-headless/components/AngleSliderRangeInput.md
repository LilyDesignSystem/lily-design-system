# AngleSliderRangeInput

a range input for selecting an angle in degrees

This is the Angular headless implementation. See `components/angle-slider-range-input/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-angle-slider-range-input></lily-angle-slider-range-input>
```

## Native forms

Set `name` to submit the angle and `form` to associate an external form.
The accessible value includes the selected step and the supplied `valueTextSuffix`.

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, AngleSliderRangeInput, LilyFormControl];
```

```html
<lily-angle-slider-range-input formControlName="answer"></lily-angle-slider-range-input>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `AngleSliderRangeInput.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `AngleSliderRangeInput.spec.ts` — vitest + TestBed render test
