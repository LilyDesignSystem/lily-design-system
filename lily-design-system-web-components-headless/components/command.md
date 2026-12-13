# Command

A headless command palette: a search region containing a text input and a listbox of results. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName), and builds a real `<input type="search">` and a `<div role="listbox">` as its own children.

The canonical contract (components/command/AGENTS.md) documents only Tab-focus and leaves arrow-key navigation to the consumer; this implementation additionally provides real keyboard navigation among the listbox's role="option" children (arrow keys, Home/End, aria-activedescendant, Enter to select) per the WAI-ARIA Combobox/Listbox patterns it already cites — filtering the result set itself remains the consumer's responsibility (the consumer supplies and updates the option children based on `value`).

- Element: `<lily-command>`

## Usage

From the Storybook story, `components/command.stories.ts`.

```html
<lily-command
  label="Command palette"
  placeholder="Search commands..."
  ><div role="option">Open file</div>
  <div role="option">Save file</div>
  <div role="option">Close window</div></lily-command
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
