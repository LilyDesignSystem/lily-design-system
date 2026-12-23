# Autosuggest

A text input that proposes matching options as users type: the WAI-ARIA combobox pattern with list autocomplete. The input is the combobox; the suggestions are a listbox of options. The consumer computes the suggestions in onInput (filtering, fetching) and passes them back in `suggestions`; the component owns the open state, the highlight, the keys and the selection.

Give each suggestion a unique, stable `value`. If results arrive in a different order, the highlight follows that value. Removing the highlighted suggestion clears the highlight. Press Escape while waiting for results to keep the list closed when they arrive.

## Props

- `class` — string, optional. Appended to the root's class list.
- `label` — string, required. Accessible name of the input and the listbox.
- `value` — string, optional. The input's text, controlled when given: update it from onInput and onSelect.
- `defaultValue` — string, default "". The starting text when uncontrolled.
- `suggestions` — { value: string; label: string }[], default []. The options to show.
- `onInput` — (query: string) => void, optional. Called as the user types.
- `onSelect` — (value: string) => void, optional. Called when a suggestion is chosen.
- `placeholder` — string, optional. Placeholder text.
- `name` — string, optional. Form field name of the input.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<Autosuggest
  label="Country"
  suggestions={suggestions}
  onInput={search}
  onSelect={setCountry}
/>
```

## Keyboard

- ArrowDown: open the list / highlight the next option (wraps)
- ArrowUp: open the list / highlight the previous option (wraps)
- Alt+ArrowDown: open without moving the highlight; Alt+ArrowUp: close
- Home / End: highlight the first / last option while the list is open
- Enter: choose the highlighted option
- Escape: close the list without choosing

## Accessibility

- role="combobox" on the input, aria-autocomplete="list", aria-expanded, aria-controls naming the listbox, aria-activedescendant naming the highlighted option (which carries aria-selected="true")
- The list stays in the DOM, hidden while closed, so aria-controls always resolves

## References

- WAI-ARIA APG combobox pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
