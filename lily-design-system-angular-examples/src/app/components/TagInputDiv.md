# TagInputDiv

an input for adding and removing tags

This is the Angular headless implementation. See `components/tag-input-div/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-tag-input-div
  label="Tags"
  [(value)]="text"
  (added)="tags.push($event)"
>
  @for (tag of tags; track tag) {
  <span class="tag">{{ tag }}</span>
  }
</lily-tag-input-div>
```

Projected content is the consumer's tags, rendered before the field.

`canAdd` — `(value: string) => boolean | void`, optional. Asked with the trimmed text before a tag is added; `false`
rejects it: `added` is not emitted and the field keeps the text, so the draft survives the rejection (tasks.md P96-T16;
Svelte's `onadd` returning false). An output cannot answer back, so a rejection needs this input.

`parse` — `(text: string) => string[]`, optional. It splits text into tags, such as on commas and line breaks. Enter then adds every tag, and a paste that splits into more than one adds them all; rejected tags stay in the field.

`inputAttributes` — an object of attributes, optional: more attributes for the inner field, such as `id`, `autocomplete`, `maxlength`, `inputmode` or `aria-describedby`. The attributes the other inputs set stay the component's.

## Angular forms

Works with `formControlName`, `[formControl]` and `ngModel` through `LilyFormControl`, the forms adapter
(`ControlValueAccessor`) in `form-control.ts` (tasks.md P96-T47). Import it beside `ReactiveFormsModule` or `FormsModule`:

```ts
imports: [ReactiveFormsModule, TagInputDiv, LilyFormControl];
```

```html
<lily-tag-input-div formControlName="answer"></lily-tag-input-div>
```

The form value is the component's `value` model: `writeValue` sets it, and each change the person makes reaches the form. The control is touched when focus leaves it as a whole. Disable it through the form control (`disable()`), not the
`disabled` input: the adapter sets `disabled` on the native controls inside. `reset()` gives the model's empty value, never
`null`.

## Files

- `TagInputDiv.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `TagInputDiv.spec.ts` — vitest + TestBed render test
