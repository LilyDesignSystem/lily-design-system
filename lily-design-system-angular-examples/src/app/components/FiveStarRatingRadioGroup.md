# FiveStarRatingRadioGroup

a fieldset radio group for selecting a 1-5 star rating

This is the Angular headless implementation. See `components/five-star-rating-radio-group/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-five-star-rating-radio-group></lily-five-star-rating-radio-group>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, FiveStarRatingRadioGroup, LilyFormControl];
```

```html
<lily-five-star-rating-radio-group formControlName="answer"></lily-five-star-rating-radio-group>
```

The form value is the `value` of the checked radio inside the group: `writeValue` checks the radio whose value matches, and choosing a radio reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `FiveStarRatingRadioGroup.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `FiveStarRatingRadioGroup.spec.ts` — vitest + TestBed render test
