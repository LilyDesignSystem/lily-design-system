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

## Trigger, actions and region

```html
<lily-expander
  label="Opening date"
  region="false"
>
  <span slot="trigger">Opening date: 1 May</span>
  <button
    slot="actions"
    type="button"
  >
    Clear
  </button>
  <fieldset>
    <legend>Opening date</legend>
    ...
  </fieldset>
</lily-expander>
```

- `trigger`: the button's content in place of the label (a summary, a count, a decorative chevron). Phrasing content only, no controls; its text is the button's name.
- `actions`: controls beside the button, never inside it, in `.expander-actions`, between the button and the content.
- `region`: `true` by default. Turn it off when the content names itself, such as a fieldset with a legend, so the name is not announced twice.
- Here `trigger` and `actions` are children with `slot="trigger"` and `slot="actions"`, read when the element connects.

## Keyboard

Enter / Space toggle (native `<button>` behaviour).

## References

- `components/expander/index.md` (canonical contract)
- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
