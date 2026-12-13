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
      <button onClick={moveRight}>→</button>
      <button onClick={moveLeft}>←</button>
    </>
  }
/>
```

## Accessibility

- role="group" on the root container
- Each list region is a `<section>` with its own aria-label

## Internationalization

- All user-facing strings are consumer-supplied.

## References

- Ant Design Transfer: https://ant.design/components/transfer
