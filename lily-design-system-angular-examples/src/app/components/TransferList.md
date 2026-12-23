# TransferList

a dual list box for moving items between two lists

This is the Angular headless implementation. See `components/transfer-list/index.md`
in the canonical repo root for the cross-framework documentation.

## Selector

```html
<lily-transfer-list
  label="Team members"
  sourceLabel="Available"
  targetLabel="Selected"
>
  <ul
    source
    role="listbox"
    tabindex="0"
    aria-label="Available people"
  >
    …
  </ul>
  <button
    actions
    data-transfer-to="target"
    type="button"
  >
    Add
  </button>
  <ul
    target
    role="listbox"
    tabindex="0"
    aria-label="Selected people"
  >
    …
  </ul>
</lily-transfer-list>
```

## Focus after a move

Mark the button that adds items with `data-transfer-to="target"` and the button that returns them with `data-transfer-to="source"`. The application moves the items. Keep the button enabled while another move is possible. Disable or remove it when the action is complete.

When the button becomes unavailable, focus follows the moved items to the destination listbox or the first available control there. Make each listbox focusable and give it an accessible name. If the application already moved focus, that choice takes priority.

## Files

- `TransferList.ts` — standalone Angular 20 component (signal inputs, OnPush)
- `TransferList.spec.ts` — vitest + TestBed render test
