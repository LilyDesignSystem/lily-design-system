# InlineEditForm

a form wrapper for inline editing of content

This is the Angular headless implementation. See `components/inline-edit-form/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-inline-edit-form></lily-inline-edit-form>
```

## Inputs added for inline creation

- `closeOnSubmit` — boolean, default `true`. With `false` a submit leaves the form open and `editing` is the caller's to
  change: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed
  (tasks.md P96-T16).

## Files

- `InlineEditForm.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `InlineEditForm.spec.ts` — vitest + TestBed render test
