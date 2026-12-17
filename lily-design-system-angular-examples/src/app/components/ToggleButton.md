# ToggleButton

a button that toggles between pressed and unpressed states

This is the Angular headless implementation. See `components/toggle-button/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-toggle-button></lily-toggle-button>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, ToggleButton, LilyFormControl];
```

```html
<lily-toggle-button formControlName="enabled"></lily-toggle-button>
```

The form value is the component's `pressed` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `ToggleButton.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `ToggleButton.spec.ts` — vitest + TestBed render test
