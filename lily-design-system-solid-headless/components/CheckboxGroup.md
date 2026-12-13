# CheckboxGroup

A headless fieldset container that groups related checkboxes under the ARIA group role. It manages a collection of checkboxes with shared state, supporting a "Select all" checkbox with automatic indeterminate state, group-level disabled state, and two-way binding of selected values. Used when multiple related checkboxes need semantic grouping and accessible labelling.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for the checkbox group via aria-label.
- `disabled` — boolean, default false. Disables the entire group via fieldset disabled.
- `children` — JSX.Element, required. Checkbox elements to render inside the fieldset.
- `...restProps` — additional HTML attributes spread onto the `<fieldset>`.

## Usage

```tsx
<CheckboxGroup label="Features">{children}</CheckboxGroup>
```

```tsx
<CheckboxGroup label="Features">
  <label>
    <input
      type="checkbox"
      name="features"
      value="wifi"
    />{" "}
    Wi-Fi
  </label>
  <label>
    <input
      type="checkbox"
      name="features"
      value="bluetooth"
    />{" "}
    Bluetooth
  </label>
  <label>
    <input
      type="checkbox"
      name="features"
      value="gps"
    />{" "}
    GPS
  </label>
</CheckboxGroup>
```

```tsx
<CheckboxGroup
  label="Toppings"
  disabled
>
  <label>
    <input
      type="checkbox"
      name="toppings"
      value="cheese"
    />{" "}
    Cheese
  </label>
</CheckboxGroup>
```

## Keyboard

- Tab: moves focus between checkboxes within the group (native behavior)
- Space: toggles the focused checkbox checked state (native behavior)

## Accessibility

- role="group" identifies the fieldset as a group of related checkboxes
- aria-label provides an accessible name so screen readers announce the group purpose
- Native `<fieldset>` disabled attribute propagates to all child inputs

## Internationalization

- The label prop is the only text; all option labels come through children
- No hardcoded user-facing strings

## References

- WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
