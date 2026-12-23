# Dial

a rotary dial control for selecting a value

This is the Angular headless implementation. See `components/dial/index.md`
in the canonical repo root for the cross-framework documentation.

With a step of `0.1`, three ArrowUp presses take `1.1` to `1.4`. Shift applies ten steps. At a limit, another press in the same direction leaves the value unchanged and sends no update.

## Selector

```html
<lily-dial></lily-dial>
```

## Files

- `Dial.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Dial.spec.ts` — vitest + TestBed render test
