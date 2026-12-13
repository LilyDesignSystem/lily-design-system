# Autosuggest

A text input that proposes matching options as users type: the WAI-ARIA combobox pattern with list autocomplete. The canonical HTML tag is `<div>`, and the custom element stands in for that wrapper div directly (see lib/dom-utils.applySelfClassName); a real `<input role="combobox">` and a `<ul role="listbox">` are built as constructed children.

Suggestions are supplied as light-DOM `<li role="option">` children (this catalog's native-element idiom for consumer-supplied list data — see Select's `<option>` children) rather than a framework `onInput` callback; the host's initial children move into the listbox. A `MutationObserver` re-scans the listbox whenever the consumer swaps the options, typically in a "lily-input" listener, and reopens or closes it to match.

- Element: `<lily-autosuggest>`

## Usage

From the Storybook story, `components/autosuggest.stories.ts`.

```html
<lily-autosuggest
  label="Country"
  placeholder="Start typing…"
  ><li
    role="option"
    data-value="uk"
  >
    United Kingdom
  </li>
  <li
    role="option"
    data-value="us"
  >
    United States
  </li>
  <li
    role="option"
    data-value="ca"
  >
    Canada
  </li></lily-autosuggest
>
```

## Attributes

- `label` — REQUIRED. Accessible name of the input and the listbox, via aria-label.
- `value` — initial input value; also a live `value` property.
- `placeholder` — placeholder text for the input.
- `name` — form field name of the input.

## Fires

- "lily-input" — CustomEvent<{ value: string }> on every input change; the consumer recomputes suggestions and updates the option children.
- "lily-select" — CustomEvent<{ value: string }> when the user chooses a suggestion (Enter or click); the option's data-value (else its text) fills the input.

## ARIA

- role="combobox" + aria-autocomplete="list" + aria-expanded +
- aria-controls + aria-activedescendant (only while an option is
- highlighted) on the input. role="listbox" on the list, hidden while
- closed; role="option" + aria-selected on each option.

## Keyboard

- ArrowDown / ArrowUp — open the listbox / move the highlight (wrapping).
- Alt+ArrowDown — open without moving the highlight. Alt+ArrowUp — close.
- Home / End — jump to the first / last option (listbox open only).
- `Enter` — choose the highlighted option.
- `Escape` — close the listbox without choosing.
- Blur closes; pressing an option keeps focus in the input so a click can choose it.

## References

- `components/autosuggest/index.md` (canonical contract)
- WAI-ARIA Combobox pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
