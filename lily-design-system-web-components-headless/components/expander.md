# Expander

A disclosure control that shows or hides additional content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName), and builds a real `<button>` trigger plus a `<div role="region">` content wrapper as its own children. The consumer's light-DOM children (the expandable content) are moved into the region once, at connect time; visibility after that is toggled via the `hidden` content attribute rather than truly removing the region — equivalent for the accessibility tree, matching this catalog's InlineEditForm precedent, and it avoids repeatedly reparenting the consumer's content.

- Element: `<lily-expander>`

## Usage

From the Storybook story, `components/expander.stories.ts`.

```html
<lily-expander
  label="Show advanced settings"
  expanded
  ><p>Here are the advanced settings that most people can leave alone.</p></lily-expander
>
```

## Attributes

- `label` — REQUIRED. Button text and accessible name for both the button and the content region.
- `expanded` — presence-based boolean; bindable.

## Keyboard

Enter / Space toggle (native `<button>` behaviour).

## References

- `components/expander/index.md` (canonical contract)
- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
