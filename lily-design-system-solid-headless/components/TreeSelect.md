# TreeSelect

A select dropdown showing a tree of hierarchical options. The component is a `role="combobox"` container with a trigger button and a panel that holds the tree (typically supplied as TreeNav/TreeList).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label.
- `expanded` — boolean, default false. Whether the tree panel is open.
- `disabled` — boolean, default false.
- `multiple` — boolean, default false. Sets data-multiple on container.
- `placeholder` — string, optional.
- `value` — string, optional. Display value on the trigger.
- `onClick` — (event: MouseEvent) => void, optional. Trigger click handler.
- `children` — JSX.Element, required. Tree content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<TreeSelect
  label="Category"
  expanded={open}
  value={selected}
  onClick={toggle}
>
  <TreeNav label="Categories">…</TreeNav>
</TreeSelect>
```

## Accessibility

- role="combobox", aria-haspopup="tree", aria-expanded, aria-label
- data-multiple when `multiple` (aria-multiselectable is invalid on a combobox)

## Internationalization

- All user-facing strings (label, placeholder, value) are consumer-supplied.

## References

- Ant Design TreeSelect: https://ant.design/components/tree-select
