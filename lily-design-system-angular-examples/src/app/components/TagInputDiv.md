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

## Files

- `TagInputDiv.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `TagInputDiv.spec.ts` — vitest + TestBed render test
