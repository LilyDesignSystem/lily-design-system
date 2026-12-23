# DateField

a structured field for entering date components

This is the Angular headless implementation. See `components/date-field/index.md`
in the canonical repo root for the cross-framework documentation.

## Form submission

With `name="start"` and `precision="month"`, the form sends `start-year` and `start-month`. Set `form` to the id of a separate form to associate every part with it. A reset restores the initial date when it matches the current precision. Cancelling the reset preserves partial edits.

## Selector

```html
<lily-date-field
  label="Birthday"
  dayLabel="Day"
  monthLabel="Month"
  yearLabel="Year"
  [error]="error()"
  [(value)]="birthday"
/>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, DateField, LilyFormControl];
```

```html
<lily-date-field formControlName="answer"></lily-date-field>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `DateField.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `DateField.spec.ts` — vitest + TestBed render test
