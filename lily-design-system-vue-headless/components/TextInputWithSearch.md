# TextInputWithSearch

A headless component that wraps a native `<input type="text">` and `<button type="button">` inside a `<div role="search">`. The search button triggers a callback with the current input value. Pressing Enter in the input also triggers the search.

## Props

- `label` — string, required. Accessible name for the search region via aria-label.
- `inputLabel` — string, required. No default: the words are yours. Accessible name for the text input.
- `searchLabel` — string, required. No default: the words are yours. Accessible label and text for the search button.
- `placeholder` — string, optional. Placeholder text for the input.
- `onsearch` — (value: string) => void, optional. Callback when search is triggered.
- `required` — boolean, default false. Whether the input is required.
- `disabled` — boolean, default false. Whether the input and button are disabled.

## Models

- `modelValue` — string, default "". Bindable text input value.

## Usage

```vue
<TextInputWithSearch
  label="Site search"
  input-label="Search terms"
  search-label="Search"
  @search="handleSearch"
  v-model="query"
/>
```

The search is reported both ways: the `search` event (`@search`) and the `onsearch` prop (`:onsearch`). Bind one of them.

## Keyboard

- Tab: Moves focus between input and search button
- Enter in input: Triggers search
- Enter/Space on button: Triggers search

## Accessibility

- role="search" on wrapper for search landmark
- aria-label on region, input, and button
