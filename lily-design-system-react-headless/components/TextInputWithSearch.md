# TextInputWithSearch

A headless component that wraps a native `<input type="text">` and `<button type="button">` inside a `<div role="search">`. The search button triggers a callback with the current input value. Pressing Enter in the input also triggers the search. Useful for search bars, filter inputs, lookup fields, and any interface with an explicit search action.

## Props

- `className` — string, optional. CSS class name.
- `label` — names the search region. Use `aria-labelledby` instead if a visible heading names it.
- `inputLabel` — string, required. No default: the words are yours. Accessible name for the text input.
- `searchLabel` — string, required. No default: the words are yours. Accessible label and text for the search button.
- `value` — optional controlled query. Pair with `onChange` or omit both to let the browser handle editing.
- `placeholder` — string, optional. Placeholder text for the input.
- `onChange` — (value: string) => void, optional. Callback when input value changes.
- `onSearch` — (value: string) => void, optional. Callback when search is triggered.
- `required` — boolean, default false. Whether the input is required.
- `disabled` — boolean, default false. Whether the input and button are disabled.
- `...restProps` — additional HTML attributes spread onto the wrapper `<div>`.

## Usage

```tsx
<TextInputWithSearch
  label="Site search"
  inputLabel="Search terms"
  searchLabel="Search"
  onSearch={handleSearch}
/>
```

## Keyboard

Enter leaves text composition alone while an input method is confirming a candidate. Both the search button and Enter use the text currently shown. An empty required field uses native validation before any search runs.

- Tab: Moves focus between input and search button
- Enter in input: Triggers search
- Enter/Space on button: Triggers search

## Accessibility

- role="search" on wrapper for search landmark
- aria-label on region, input, and button

## Internationalization

- label, inputLabel, searchLabel, placeholder are the only user-facing strings

## References

- WAI-ARIA search role: https://www.w3.org/TR/wai-aria-1.2/#search
