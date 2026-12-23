# Editable

an inline-editable text element that toggles between view and edit modes

This is the Angular headless implementation. See `components/editable/index.md`
in the canonical repo root for the cross-framework documentation.

Press Enter to save the draft or Escape to discard it. Both actions return focus to the display button. While composing text with an input method, these keys remain available to the input method. Disabling the component also disables an open editor.

## Selector

```html
<lily-editable
  label="Title"
  [(value)]="title"
  [(editing)]="editing"
/>
```

## Files

- `Editable.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Editable.spec.ts` — vitest + TestBed render test
