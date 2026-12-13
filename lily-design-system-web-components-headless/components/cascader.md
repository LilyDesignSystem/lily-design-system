# Cascader

A multi-level dropdown for selecting a value from a hierarchy. The canonical HTML tag is `<div>`, and the custom element stands in for that wrapper div directly (see lib/dom-utils.applySelfClassName): a real `<button class="cascader-trigger">` and a `<div class="cascader-panel">` are built as constructed children, moving the host's original light-DOM children (the panel's nested option lists) into the panel.

Unlike react-headless's fully-controlled port (where the consumer must toggle `expanded` itself via `onClick`), this component self-manages `expanded` as a bindable host attribute — matching Dialog's `open` and every other interactive component in this catalog, and matching html-headless's real click-to-toggle script.

- Element: `<lily-cascader>`

## Usage

From the Storybook story, `components/cascader.stories.ts`.

```html
<lily-cascader
  label="Region"
  placeholder="Select…"
  ><ul role="tree">
    <li>England</li>
    <li>Scotland</li>
    <li>Wales</li>
  </ul></lily-cascader
>
```

## Attributes

- `label` — REQUIRED. Accessible name via aria-label.
- `expanded` — presence-based boolean; bindable. Shows/hides the panel.
- `disabled` — presence-based boolean; disables the trigger button.
- `placeholder` — shown on the trigger when no value is set.
- `value` — display value shown on the trigger.

## Keyboard

Tab focuses the trigger; Enter/Space toggle the panel (native `<button>` behaviour); Escape on the trigger closes the panel.

## References

- `components/cascader/index.md` (canonical contract)
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
