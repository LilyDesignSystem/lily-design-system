# Command

A headless command palette: a search region containing a text input and a listbox of results. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName), and builds a real `<input type="search">` and a `<div role="listbox">` as its own children.

Use the arrow keys to move through available options and Enter to choose one. Disabled options cannot be chosen by clicking them. Filter the results in response to the input event.

- Element: `<lily-command>`

## Usage

From the Storybook story, `components/command.stories.ts`.

```html
<lily-command
  label="Command palette"
  placeholder="Search commands..."
  ><div
    role="option"
    aria-selected="false"
  >
    Open file
  </div>
  <div
    role="option"
    aria-selected="false"
    aria-disabled="true"
  >
    Save file
  </div>
  <div
    role="option"
    aria-selected="false"
  >
    Close window
  </div></lily-command
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the search region, the input, and the listbox, via aria-label.
- `placeholder` — optional placeholder text for the search input.
- `value` — bindable current search text; also a live `value` property.
- `...rest` — spread onto the outer wrapper (the host itself).

Fires a bubbling, composed "lily-change" CustomEvent<{ value: string }> when a result is selected (Enter or pointer click).

## References

- `components/command/index.md` (canonical contract)
- WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
