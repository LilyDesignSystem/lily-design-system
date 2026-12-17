# TextAreaInputWithCharacterCounter

a multi-line text area input with a caption below that is a character counter "[number] of [maximum] characters"

This is the Angular headless implementation. See `components/text-area-input-with-character-counter/index.md`
in the canonical repo root for the cross-framework documentation.

`counterTemplate` has no default: the words are the consumer's.

## Selector

```html
<lily-text-area-input-with-character-counter
  label="Notes"
  [maxLength]="200"
  counterTemplate="{count} of {max} characters"
  [(value)]="notes"
/>
```

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, TextAreaInputWithCharacterCounter, LilyFormControl];
```

```html
<lily-text-area-input-with-character-counter
  formControlName="answer"
></lily-text-area-input-with-character-counter>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `TextAreaInputWithCharacterCounter.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `TextAreaInputWithCharacterCounter.spec.ts` — vitest + TestBed render test
