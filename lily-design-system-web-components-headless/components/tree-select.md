# TreeSelect

A select dropdown showing a tree of hierarchical options. Renders a `<div>` around a `<button role="combobox">`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. Behaviour idiom follows this catalog's own split-button.ts: internal open/closed state, reflected via aria-expanded/hidden, plus a bubbling, composed "lily-expanded-change" CustomEvent<{ expanded: boolean }> so a consumer can observe the toggle without polling attributes.

- Element: `<lily-tree-select>`

## Usage

From the Storybook story, `components/tree-select.stories.ts`.

```html
<lily-tree-select
  label="Select category"
  placeholder="Choose…"
  ><ul role="tree">
    <li role="treeitem">Cardiology</li>
    <li role="treeitem">Radiology</li>
  </ul></lily-tree-select
>
```

## Attributes

- `label` — REQUIRED. aria-label for the combobox.
- `expanded` — presence-based boolean; bindable (also a JS `expanded` property, mirroring split-button's `menuOpen`).
- `disabled` — presence-based boolean; disables the trigger.
- `multiple` — presence-based boolean; sets data-multiple="true".
- `placeholder` — optional. Trigger text when no value is set.
- `value` — optional. Display value shown on the trigger.

The `children` slot is tree content only (typically TreeNav/TreeList), moved into `.tree-select-panel` — the trigger's text comes from the value/placeholder attributes instead, since those are plain strings.

## Keyboard

- `Tab` — focus the trigger.
- Enter/Space (native `<button>` activation) — toggle the panel.
- `Escape` — close the panel and return focus to the trigger.

## References

- `components/tree-select/index.md` (canonical contract)
- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
- WAI-ARIA Tree Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
