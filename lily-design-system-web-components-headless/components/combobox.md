# Combobox

A headless combobox: a text input paired with a dropdown listbox of suggestions, following the WAI-ARIA combobox (list autocomplete) pattern. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element; it builds a real `<input role="combobox">` and a `<div role="listbox">` as its own children.

lib/combobox-keys.ts owns the keys, typing, blur and pointer, the module the catalogs share (components/combobox/AGENTS.md). Filtering the option list remains the consumer's responsibility: the consumer supplies and updates the option children, and this component navigates and selects among whatever is currently present.

- Element: `<lily-combobox>`

A native form reset closes the list and restores the initial text and selection. Supply `results-label` with a `{n}` placeholder and `no-results-label` to announce a changing `result-count`. The delay defaults to 500 milliseconds and can be changed with `status-delay`.

## Usage

From the Storybook story, `components/combobox.stories.ts`.

```html
<lily-combobox
  label="Choose a fruit"
  open
  ><div
    role="option"
    aria-selected="false"
  >
    Apple
  </div>
  <div
    role="option"
    aria-selected="false"
    aria-disabled="true"
  >
    Apricot
  </div>
  <div
    role="option"
    aria-selected="false"
  >
    Banana
  </div></lily-combobox
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label on both the input and the listbox.
- `described-by` — optional. Ids for `aria-describedby` on the inner `<input>`, such as a field's description and error; an `aria-describedby` on the host would describe the wrapper (tasks.md P96-T17).
- `invalid` — presence-based boolean (`invalid="false"` counts as absent). `aria-invalid="true"` on the inner `<input>` while an error is shown.
- `value` — bindable current input text; also a live `value` property.
- `open` — presence-based boolean; bindable dropdown visibility. Also a live `open` property.
- `...rest` — spread onto the outer wrapper (the host itself).

The listbox stays in the DOM at all times (toggled via the `hidden` content attribute rather than added/removed) — equivalent for both the accessibility tree and visual rendering, matching this catalog's InlineEditForm precedent, and it keeps the listbox's id valid for aria-controls even while closed.

Consumer's children are option elements (any element carrying role="option") moved into the listbox once, at connect time.

Fires a bubbling, composed "lily-change" CustomEvent<{ value: string }> when an option is selected (Enter or pointer click).

## References

- `components/combobox/index.md` (canonical contract)
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

## Form value (tasks.md P96-T45)

`<lily-combobox>` is a form-associated custom element (`ElementInternals`): with `name` the form sends `selected` (attribute and property), the chosen option's `data-value` (else its text), never the words in the field; typing clears it, and a form reset puts the text and the selection back. `input-id` names the inner input.
