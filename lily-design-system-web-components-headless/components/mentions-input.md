# MentionsInput

A text input with at-mention autocomplete suggestions. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName): it builds an inner `<input class="mentions-input-control" role="combobox">` once, plus a `<div class="mentions-input-suggestions">` that the consumer's light-DOM children (typically a Listbox) are moved into. The `expanded` attribute is the single source of truth for open/closed — the canonical contract (matching every other framework's port) leaves _deciding when_ to open the panel (typing the trigger character, filtering matches) to the consumer; this component only keeps the DOM in sync with that decision.

- Element: `<lily-mentions-input>`

## Usage

From the Storybook story, `components/mentions-input.stories.ts`.

```html
<lily-mentions-input
  label="Comment"
  placeholder="Type @ to mention someone"
  ><ul role="listbox">
    <li role="option">@alice</li>
    <li role="option">@bob</li>
  </ul></lily-mentions-input
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the input, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `trigger-char` — default "@". Exposed as data-trigger-char on the host.
- `expanded` — presence-based boolean; bindable. Toggles aria-expanded on the input and the hidden attribute on the suggestions panel.
- `placeholder` — optional, applied to the input.
- `disabled` — presence-based boolean, applied to the input.

## References

- `components/mentions-input/index.md` (canonical contract)
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
- Ant Design Mentions: https://ant.design/components/mentions
