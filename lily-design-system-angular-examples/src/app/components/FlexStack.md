# FlexStack

a flex layout container for vertical or horizontal stacking with consistent gap

This is the Angular headless implementation. See `components/flex-stack/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-flex-stack></lily-flex-stack>
```

## Inputs

- `direction`: `"row" | "column"` (default `"column"`), mirrored as `data-direction`
- `gap`: string (default `"1rem"`)
- `align`, `justify`: string (optional) -- `align-items` and `justify-content`
- `inlineStyle`: boolean (default `true`) -- `false` writes no `style` attribute; the layout is `data-direction`, `data-gap`, `data-align` and `data-justify` for your stylesheet, for a Content Security Policy without `'unsafe-inline'` styles (tasks.md P96-T28)

## Files

- `FlexStack.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `FlexStack.spec.ts` — vitest + TestBed render test
