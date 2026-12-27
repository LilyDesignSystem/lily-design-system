# InsetText

indented text to distinguish it from surrounding content

This is the Angular headless implementation. See `components/inset-text/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-inset-text></lily-inset-text>
```

## Inputs

- `role`: `"note"` by default. Another role replaces it, and `[role]="null"` removes it where the text is not a note.
- `label`: the `aria-label`; leave it out without a role, as a plain `<div>` cannot be named.
- `className`: extra classes.

## Files

- `InsetText.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `InsetText.spec.ts` — vitest + TestBed render test
