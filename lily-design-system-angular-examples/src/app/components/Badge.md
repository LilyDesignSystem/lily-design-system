# Badge

A static badge uses plain text. A nonblank label gives a static count `role="img"` and an accessible name, such as “3 unread messages”. Set `live` to announce changes through `role="status"`. A blank label leaves the visible text available.

This is the Angular headless implementation. See `components/badge/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-badge label="3 unread messages">3</lily-badge>
```

## Files

- `Badge.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `Badge.spec.ts` — vitest + TestBed render test
