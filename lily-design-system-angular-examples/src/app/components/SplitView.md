# SplitView

a two-panel resizable layout container with a draggable divider between them

This is the Angular headless implementation. See `components/split-view/index.md`
in the canonical repo root for the cross-framework documentation.

The default separator uses the group label and points to the primary panel with `aria-controls`. Keyboard and pointer changes update `data-split-percent` on the group and `--splitter-position` on the separator. The application styles the panels. Supply an accessible name on a custom divider. Use `[(splitPercent)]` to keep the application value in sync.

## Selector

```html
<lily-split-view
  label="Editor and preview"
  [(splitPercent)]="split"
>
  <div primary>…</div>
  <div secondary>…</div>
</lily-split-view>
```

## Files

- `SplitView.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `SplitView.spec.ts` — vitest + TestBed render test
