# Splitter

a draggable divider for resizing adjacent panels

This is the Angular headless implementation. See `components/splitter/index.md`
in the canonical repo root for the cross-framework documentation.

`[unitSize]` is the pixels per unit: a drag is then relative to where it was pressed, and with 1 the value is in CSS pixels. Without it the value is a percentage of the parent.

## Selector

```html
<lily-splitter></lily-splitter>
```

## Files

- `Splitter.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Splitter.spec.ts` — vitest + TestBed render test
