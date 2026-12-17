# AccordionCheckbox

a checkbox option that reveals an accordion panel when checked

This is the Angular headless implementation. See `components/accordion-checkbox/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-accordion-checkbox
  label="Send me updates"
  [(checked)]="updates"
>
  <textarea aria-label="Topics"></textarea>
</lily-accordion-checkbox>
```

## Inputs

- `label`: string -- the checkbox label text; a missing name warns in development.
- `checked`: boolean, two-way -- whether the checkbox is checked and the panel shown. A form reset restores it.
- `id`: string -- base for the `{id}-checkbox` and `{id}-panel` ids; generated when not given.
- `className`: string -- appended to the root class list.

The root is a plain `<div>` with no `aria-label`: the checkbox's own label names it. Space toggles it, natively.

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, AccordionCheckbox, LilyFormControl];
```

```html
<lily-accordion-checkbox formControlName="enabled"></lily-accordion-checkbox>
```

The form value is the component's `checked` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `AccordionCheckbox.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `AccordionCheckbox.spec.ts` — vitest + TestBed render test
