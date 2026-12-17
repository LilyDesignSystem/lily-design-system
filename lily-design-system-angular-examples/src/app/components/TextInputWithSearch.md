# TextInputWithSearch

a single-line text input field <input type="text"> with search capability

This is the Angular headless implementation. See `components/text-input-with-search/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-text-input-with-search
  label="Site"
  inputLabel="Terms"
  searchLabel="Search"
  [(value)]="terms"
  (search)="find($event)"
/>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, TextInputWithSearch, LilyFormControl];
```

```html
<lily-text-input-with-search formControlName="answer"></lily-text-input-with-search>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `TextInputWithSearch.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `TextInputWithSearch.spec.ts` — vitest + TestBed render test
