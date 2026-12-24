# Slider

a draggable control for selecting a value along a track

This is the Angular headless implementation. See `components/slider/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-slider
  label="Volume"
  [(value)]="volume"
  [min]="0"
  [max]="100"
  [step]="5"
></lily-slider>
```

## Native forms

Set `name` to submit the slider value. Set `form` to the id of the owning form when the slider sits outside it.
Resetting the form restores the initial position within the current limits.

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, Slider, LilyFormControl];
```

```html
<lily-slider formControlName="answer"></lily-slider>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `Slider.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Slider.spec.ts` — vitest + TestBed render test
