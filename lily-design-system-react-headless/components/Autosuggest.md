# Autosuggest

A text input that proposes matching options as users type: the WAI-ARIA combobox pattern with list autocomplete.

See `components/autosuggest/index.md` for the canonical documentation (ARIA, keyboard, behaviour).

Arrow Down and Arrow Up open the list and wrap through the results. Home and End jump to the first and last results. Enter selects the highlight. Escape and blur dismiss suggestions, including results that arrive later.

Give each suggestion a unique, stable `value`. The highlight follows that value when results reorder. If the option disappears, Enter leaves the field unchanged until the user highlights another result.

## Props

- Name the input and listbox with `label` or `labelledBy`. An external label can target the input through `inputId`.
- `value`: string (optional) — the input's text, controlled when given; update it from `onInput` and `onSelect`
- `defaultValue`: string (default `""`) — the starting text when uncontrolled
- `suggestions`: `{ value: string; label: string }[]` (default `[]`) — the options to show
- `onInput`: `(query: string) => void` — called as the user types; recompute `suggestions` here
- `onSelect`: `(value: string) => void` — called with the chosen suggestion's value
- `placeholder`, `name`: string — on the input
- `className` and rest props — on the root `<div>`

## Field accessibility

The control receives `aria-describedby`, `aria-invalid` and `aria-errormessage`. Without `label`, `labelledBy` or `inputId`, use `aria-label` or `aria-labelledby` to name it. A wrapper with an explicit role keeps its own ARIA attributes.

## Usage

```tsx
import { useState } from "react";
import Autosuggest, { type AutosuggestSuggestion } from "./Autosuggest";

export function FruitSearch({
  search,
  onChoose,
}: {
  search: (query: string) => AutosuggestSuggestion[];
  onChoose: (value: string) => void;
}) {
  const [suggestions, setSuggestions] = useState<AutosuggestSuggestion[]>([]);
  return (
    <Autosuggest
      label="Fruit"
      suggestions={suggestions}
      onInput={(query) => setSuggestions(search(query))}
      onSelect={onChoose}
    />
  );
}
```
