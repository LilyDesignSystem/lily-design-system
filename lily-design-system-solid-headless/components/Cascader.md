# Cascader

A multi-level dropdown for selecting a value from a hierarchy. The component is a `role="combobox"` container with a trigger button and a panel that holds nested option lists supplied by the consumer.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, REQUIRED. aria-label for the combobox.
- `expanded` — boolean, default false. Whether the panel is open.
- `disabled` — boolean, default false. Disables the trigger button.
- `placeholder` — string, optional. Placeholder shown on the trigger when no value.
- `value` — string, optional. Display value on the trigger.
- `onClick` — (event: MouseEvent) => void, optional. Trigger click handler.
- `children` — JSX.Element, required. Panel content (typically nested option lists).
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<Cascader
  label="Region"
  expanded={open}
  value={selected}
  onClick={toggle}
>
  <ul>…</ul>
</Cascader>
```

```tsx
<Cascader
  label="Region"
  placeholder="Select…"
  expanded={false}
>
  <ul role="tree">…</ul>
</Cascader>
```

## Keyboard

- Tab: focus the trigger
- Enter / Space on trigger: opens the panel (consumer toggles `expanded`)

## Accessibility

- role="combobox", aria-haspopup="tree", aria-expanded, aria-label

## Internationalization

- label, placeholder, value are all consumer-supplied

## References

- Ant Design Cascader: https://ant.design/components/cascader
