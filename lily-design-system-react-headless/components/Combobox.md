# Combobox

An editable text field with a list of suggested choices. The field keeps focus while the user highlights options. The list remains mounted so `aria-controls` always names a panel.

## Field accessibility

The control receives `aria-describedby`, `aria-invalid` and `aria-errormessage`. Without `label`, `labelledBy` or `inputId`, use `aria-label` or `aria-labelledby` to name it. A wrapper with an explicit role keeps its own ARIA attributes. The control lists `describedBy` IDs first and removes duplicate IDs. A true `invalid` prop takes precedence over `aria-invalid`.

## Usage

```tsx
<Combobox
  label="City"
  name="city"
>
  <div
    role="option"
    aria-selected="false"
    data-value="LIS"
  >
    Lisbon
  </div>
  <div
    role="option"
    aria-selected="false"
    data-value="LYS"
  >
    Lyon
  </div>
</Combobox>
```

## Managing text, selection and visibility

- Omit `value` for local editing or pass `value` with `onChange` to control the text. Filter the option children in response to the query.
- Omit `open` for automatic opening and closing. To manage visibility, update `open` from `onOpenChange`.
- Choosing an option writes its `data-value` or trimmed text and calls `onSelect`. `selected` tracks this choice. Typing clears it. `onSelectedChange` reports both changes.
- With `name`, a hidden input submits the selected value. Free text leaves that field empty. Set `form` to associate both controls with a form by id. Reset restores the original text and selection unless cancelled.

## Keyboard and accessibility

Arrow Down and Arrow Up open the list and wrap through available results. Home and End move to the ends of an open list. Enter chooses the highlighted option. Alt with Arrow Down opens without highlighting. Alt with Arrow Up, Escape and blur close the list. Escape while closed stays available to a surrounding dialog.

Name the input and listbox with `label` or `labelledBy`. An external label can target the text field through `inputId`. Use `describedBy` for hint or error ids and `invalid` for an invalid field. Additional HTML attributes go on the root div.

Pass `resultCount`, `resultsLabel` and `noResultsLabel` to announce matches after typing pauses. The default `statusDelay` is 500 milliseconds. Closing the list clears the status.
