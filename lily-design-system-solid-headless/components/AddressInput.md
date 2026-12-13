# AddressInput

A group for the parts of a postal address (line 1, line 2, town, postcode, ...). Renders a `<div>` with the `address-input` hook and role="group", named by `label`.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name, rendered as aria-label on the root.
- `children` — JSX.Element, required. The content.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<AddressInput label="…">…</AddressInput>
```

```tsx
<AddressInput label="Delivery address">
  <TextInput label="Line 1" />
  <TextInput label="Postcode" />
</AddressInput>
```

## Keyboard

- Tab moves between the inputs inside the group (native)

## Accessibility

- aria-label comes from `label`
- role="group" on the root, so the label is announced with the group

## Internationalization

- No hardcoded user-facing strings

## References

- WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group
