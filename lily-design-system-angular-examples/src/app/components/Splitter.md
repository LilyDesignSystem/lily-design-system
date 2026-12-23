# Splitter

a draggable divider for resizing adjacent panels

This is the Angular headless implementation. See `components/splitter/index.md`
in the canonical repo root for the cross-framework documentation.

`[unitSize]` is the pixels per unit: a drag is then relative to where it was pressed, and with 1 the value is in CSS pixels. Without it the value is a percentage of the parent.

Use the arrow keys along the resize axis. Hold Shift to move ten steps. Home and End move to the bounds. Enter collapses to the minimum and restores the previous position. A vertical separator reverses its left and right keys in a right-to-left layout.

Bind `[(value)]` for live updates and handle `(commit)` to save a settled position once per moving key press or drag.

## Selector

```html
<lily-splitter
  label="Resize sidebar"
  [(value)]="width"
  [min]="208"
  [max]="480"
  [unitSize]="1"
  (commit)="saveWidth($event)"
></lily-splitter>
```

## Files

- `Splitter.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Splitter.spec.ts` — vitest + TestBed render test
