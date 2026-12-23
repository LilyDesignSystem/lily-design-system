# HorizontalScroller

a horizontally scrollable content container

This is the Angular headless implementation. See `components/horizontal-scroller/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-horizontal-scroller></lily-horizontal-scroller>
```

## Files

- `HorizontalScroller.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `HorizontalScroller.spec.ts` — vitest + TestBed render test

## Keyboard use inside the region

The region handles Left, Right, Home and End when the region itself has focus. A text input inside it keeps those keys for editing. The region also leaves canceled events, composition and browser shortcuts alone. Scrolling is immediate when the operating system requests reduced motion or the document root has `data-motion="reduce"`.
