# MultiSelectWithExtras

A wrapper `<div>` with `before` / `after` content around a native `<select multiple>`.

## Props

- `className`: string (optional) -- on the wrapper
- Use `label`, `labelledBy` or a visible label linked to `inputId` to name the select.
- Set `name` to submit one entry per selected option. Set `form` to the ID of an external form if needed.
- `value`: string[] (default `[]`); `onChange(values: string[])`
- `size`, `required`, `disabled` -- on the select
- `before`, `after`: ReactNode (optional)
- `children`: `Option` elements
- `...restProps` -- spread onto the wrapper

## Field accessibility

The control receives `aria-describedby`, `aria-invalid` and `aria-errormessage`. Without `label`, `labelledBy` or `inputId`, use `aria-label` or `aria-labelledby` to name it. A wrapper with an explicit role keeps its own ARIA attributes.

## Usage

```tsx
<MultiSelectWithExtras
  label="Tags"
  before={<span>Tags</span>}
  value={tags}
  onChange={setTags}
>
  <Option value="a">A</Option>
</MultiSelectWithExtras>
```

## Keyboard Interactions

Native `<select multiple>`.

## ARIA

Native listbox on the select; wrapper has no role.

## Related components

`SelectWithExtras`, `MultiSelect`.
