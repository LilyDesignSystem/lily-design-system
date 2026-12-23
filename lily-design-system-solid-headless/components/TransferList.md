# TransferList

A dual list box for moving items between two lists. The component is a `role="group"` container with two `<section>` regions (source and target) and an optional actions slot between them. The consumer supplies the actual list contents and the move-buttons.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label for the group.
- `sourceLabel` — string, REQUIRED. aria-label for the source section.
- `targetLabel` — string, REQUIRED. aria-label for the target section.
- `source` — JSX.Element, REQUIRED. Source list content.
- `target` — JSX.Element, REQUIRED. Target list content.
- `actions` — JSX.Element, optional. Action buttons between the two lists.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<TransferList
  label="Permissions"
  sourceLabel="Available"
  targetLabel="Selected"
  source={<Listbox label="Available">…</Listbox>}
  target={<Listbox label="Selected">…</Listbox>}
  actions={
    <>
      <button
        type="button"
        data-transfer-to="target"
        onClick={moveRight}
      >
        Add to selected
      </button>
      <button
        type="button"
        data-transfer-to="source"
        onClick={moveLeft}
      >
        Return to available
      </button>
    </>
  }
/>
```

## Focus after a move

Mark the button that adds items with `data-transfer-to="target"` and the button that returns them with `data-transfer-to="source"`. The application moves the items. Keep the button enabled while another move is possible. Disable or remove it when the action is complete.

When the button becomes unavailable, focus follows the moved items to the destination listbox or the first available control there. Make each listbox focusable and give it an accessible name. If the application already moved focus, that choice takes priority.

## Accessibility

- role="group" on the root container
- Each list region is a `<section>` with its own aria-label

## Internationalization

- All user-facing strings are consumer-supplied.

## References

- Ant Design Transfer: https://ant.design/components/transfer
