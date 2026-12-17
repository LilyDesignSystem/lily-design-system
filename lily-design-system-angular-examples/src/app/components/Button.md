# Button

a generic clickable button element

This is the Angular headless implementation. See `components/button/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-button></lily-button>
```

## Density

`density="more"` (or a bound `[density]`), or a static `data-density="more"`, on `<lily-button>` is rendered on the inner
`<button>`, where the themes' staff density reads it (tasks.md P96-T6, P96-T38); without it the attribute would stay on
the host element. Bind `[density]` for a value that changes.

## Files

- `Button.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Button.spec.ts` — vitest + TestBed render test
