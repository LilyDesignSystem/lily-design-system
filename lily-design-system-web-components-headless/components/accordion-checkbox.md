# AccordionCheckbox

A checkbox option that reveals an accordion panel when checked. The canonical HTML tag is `<div>`, and the custom element stands in for that wrapper div directly (see lib/dom-utils.applySelfClassName); the checkbox input, its label, and the revealable panel are all built as constructed children inside it, moving the host's original light-DOM children (the panel content) into the panel.

- Element: `<lily-accordion-checkbox>`

## Usage

From the Storybook story, `components/accordion-checkbox.stories.ts`.

```html
<lily-accordion-checkbox label="I have additional comments"
  >Tell us more in the text area below.</lily-accordion-checkbox
>
```

## Attributes

- `label` — REQUIRED. The checkbox label text.
- `checked` — presence-based boolean; bindable. Reveals the panel when present.
- `data-id` — optional base id used to link the checkbox and panel (auto-generated when absent so multiple instances don't collide).

Fires a bubbling, composed "lily-change" CustomEvent<{ checked: boolean }> whenever the state changes by user interaction.

## Keyboard

Tab focuses the checkbox; Space toggles it (native `<input type="checkbox">` behaviour).

## References

- `components/accordion-checkbox/index.md` (canonical contract)
- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
