# InputWithMask

an input displaying a format mask placeholder for the user to fill in

This is the Angular headless implementation. See `components/input-with-mask/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-input-with-mask
  label="Phone"
  mask="___-____"
  [(value)]="phone"
/>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, InputWithMask, LilyFormControl];
```

```html
<lily-input-with-mask formControlName="answer"></lily-input-with-mask>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `InputWithMask.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `InputWithMask.spec.ts` — vitest + TestBed render test
