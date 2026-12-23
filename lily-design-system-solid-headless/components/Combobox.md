# Combobox

A headless combobox combining a text input with a dropdown listbox of suggestions for autocomplete or type-ahead search experiences. Users type into the input to filter suggestions, then select from matching options in the dropdown. Commonly used for search fields, address inputs, tag selectors, and choosing from large option sets.

Use `name` to submit the selected option’s value. Typing clears that selection. When you pass `form`, both the text input and the hidden field belong to that form. Resetting it restores the initial text and selection and closes the list.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label on both input and listbox.
- `describedBy` — string, optional. ids for `aria-describedby` on the inner `<input>`, such as a field's description and error; rest props go to the wrapper, so they cannot carry it (tasks.md P96-T17).
- `invalid` — boolean, default false. `aria-invalid="true"` on the inner `<input>` while an error is shown.
- `value` — string, default "". Omit this prop for local editing or update it from `onChange`.
- `open` — boolean, default false. Omit this prop to let the component handle opening and closing. To control it, update it from `onOpenChange`.
- `onSelect` — function, optional. Called with the chosen option's data-value, else its text.
- `children` — JSX.Element, required. Option elements rendered inside the listbox dropdown.
- `...restProps` — additional HTML attributes spread onto the wrapper `<div>`.

## Usage

```tsx
<Combobox
  label="Search"
  value={value}
  onChange={setValue}
  open={open}
  onOpenChange={setOpen}
>
  <div role="option">Option 1</div>
</Combobox>
```

```tsx
<Combobox
  label="Select a fruit"
  value={value}
  onChange={setValue}
  open={open}
  onOpenChange={setOpen}
>
  {filtered.map((option) => (
    <div role="option">{option}</div>
  ))}
</Combobox>
```

## Keyboard

- ArrowDown, ArrowUp: open on the first or last option, then move and wrap
- Home, End: jump to the first or last option while open
- Enter: choose the highlighted option
- Escape: close while open; left alone while closed
- Alt+ArrowDown opens without a highlight; Alt+ArrowUp closes

## Accessibility

- role="combobox" on the input identifies it as a combobox widget
- aria-expanded reflects the open state for screen readers
- aria-controls links the input to the associated listbox by ID
- aria-autocomplete="list" indicates suggestions are provided via a list
- role="listbox" on the dropdown identifies selectable options

## Internationalization

- The label prop provides the accessible name; no hardcoded strings
- All option content is provided by consumers through the children prop

## References

- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

## Form value (tasks.md P96-T45)

`name`, `form`, `inputId`, `selected` and `onSelectedChange`: the chosen option's `data-value` (else its text), cleared when the person types; a hidden input sends it, never the words in the field, and a form reset puts the text (through `onChange`) and the selection back.
