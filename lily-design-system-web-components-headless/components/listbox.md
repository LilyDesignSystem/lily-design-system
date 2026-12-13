# Listbox

A list of selectable options using the ARIA listbox role, with full keyboard navigation. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). The consumer supplies option elements as light-DOM children (`role="option" tabindex="-1"`) and manages selection state (`aria-selected`) externally.

- Element: `<lily-listbox>`

## Usage

From the Storybook story, `components/listbox.stories.ts`.

```html
<lily-listbox label="Select priority">
  <div
    role="option"
    tabindex="-1"
    aria-selected="true"
  >
    High
  </div>
  <div
    role="option"
    tabindex="-1"
    aria-selected="false"
  >
    Medium
  </div>
  <div
    role="option"
    tabindex="-1"
    aria-selected="false"
  >
    Low
  </div>
</lily-listbox>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.

## Keyboard

- `ArrowDown` — move focus to the next option, wrapping from last to first.
- `ArrowUp` — move focus to the previous option, wrapping from first to last.
- `Home` — move focus to the first option.
- `End` — move focus to the last option.

## References

- `components/listbox/index.md` (canonical contract)
- WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
