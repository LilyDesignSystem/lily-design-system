# SelectWithExtras

a select dropdown with additional features like search or groups

This is the Angular headless implementation. See `components/select-with-extras/index.md`
in the canonical repo root for the cross-framework documentation.

Mark the extras with the `before` or `after` attribute; the rest is the options.

Use `name` for the submission name and `form` for the ID of an external form. Both attributes apply to the native select.

## Selector

```html
<lily-select-with-extras
  label="Colour"
  [(value)]="colour"
>
  <span before>Before</span>
  <option value="red">Red</option>
</lily-select-with-extras>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, SelectWithExtras, LilyFormControl];
```

```html
<lily-select-with-extras formControlName="answer"></lily-select-with-extras>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `SelectWithExtras.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `SelectWithExtras.spec.ts` — vitest + TestBed render test
