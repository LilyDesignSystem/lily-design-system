# Autosuggest

a text input that proposes matching options as users type

This is the Angular headless implementation. See `components/autosuggest/index.md`
in the canonical repo root for the cross-framework documentation.

Give each suggestion a unique, stable `value`. If results arrive in a different order, the highlight follows that value. Removing the highlighted suggestion clears the highlight. Press Escape while waiting for results to keep the list closed when they arrive.

## Selector

```html
<lily-autosuggest
  label="Fruit"
  [(value)]="fruit"
  [suggestions]="suggestions"
  (query)="suggestions = search($event)"
  (selected)="onSelected($event)"
></lily-autosuggest>
```

## Inputs and outputs

- `label` (string) — accessible name of the input and the listbox
- `value` (string, two-way `model`) — the input's text; restored on form reset
- `suggestions` (`AutosuggestSuggestion[]`: `{ value, label }`) — the options to show
- `placeholder`, `name` (string) — on the input
- `className` (string) — appended to the root's class list
- `query` (output, string) — as the user types; recompute `suggestions` here
- `selected` (output, string) — the chosen suggestion's value

The keys: ArrowDown / ArrowUp open the list and move the highlight (wrapping), Home / End jump while it is open, Enter
chooses, Escape closes; blur closes too.

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, Autosuggest, LilyFormControl];
```

```html
<lily-autosuggest
  label="Fruit"
  formControlName="answer"
  [suggestions]="suggestions"
/>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `Autosuggest.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Autosuggest.spec.ts` — vitest + TestBed render test
