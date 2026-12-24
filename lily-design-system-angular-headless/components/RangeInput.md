# RangeInput

a slider input for selecting a value within a range <input type="range">

This is the Angular headless implementation. See `components/range-input/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-range-input></lily-range-input>
```

## Native forms

Use `name` to include the slider in submitted form data. Set `form` to a form id when the slider sits outside that form.
A native reset restores the starting position within the current limits.

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, RangeInput, LilyFormControl];
```

```html
<lily-range-input formControlName="answer"></lily-range-input>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `RangeInput.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `RangeInput.spec.ts` — vitest + TestBed render test
