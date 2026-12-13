# TransferList

A dual list box for moving items between two lists. Renders a `<div role="group">`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element.

`source`, `target`, and `actions` are "slots" per the canonical contract; since this catalog is light-DOM only (no shadow root, no real `<slot>`), a slotted child is marked `slot="source"` / `slot="target"` / `slot="actions"` and this component distributes it into the matching region — the same convention FeaturePhoto/InputGroup use.

- Element: `<lily-transfer-list>`

## Usage

From the Storybook story, `components/transfer-list.stories.ts`.

```html
<lily-transfer-list
  label="Assign roles"
  source-label="Available roles"
  target-label="Selected roles"
  ><ul
    role="listbox"
    slot="source"
  >
    <li role="option">Admin</li>
    <li role="option">Editor</li>
  </ul>
  <div slot="actions">
    <button
      type="button"
      aria-label="Move to selected"
    >
      →</button
    ><button
      type="button"
      aria-label="Move to available"
    >
      ←
    </button>
  </div>
  <ul
    role="listbox"
    slot="target"
  >
    <li role="option">Viewer</li>
  </ul></lily-transfer-list
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `source-label` — REQUIRED. aria-label for the source `<section>`.
- `target-label` — REQUIRED. aria-label for the target `<section>`.

## Usage notes

- `<lily-transfer-list label="Assign roles" source-label="Available roles" target-label="Selected roles">` `<ul role="listbox" slot="source">`…`</ul>` `<div slot="actions">``<button type="button">`→`</button>``<button type="button">`←`</button>``</div>` `<ul role="listbox" slot="target">`…`</ul>`
- `</lily-transfer-list>`

## References

- `components/transfer-list/index.md` (canonical contract)
- WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
- Ant Design Transfer: https://ant.design/components/transfer
