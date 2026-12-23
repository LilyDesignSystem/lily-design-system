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
  ><select
    slot="source"
    aria-label="Available roles"
    size="3"
  >
    <option>Editor</option>
  </select>
  <div slot="actions">
    <button
      type="button"
      data-transfer-to="target"
    >
      Add editor</button
    ><button
      type="button"
      data-transfer-to="source"
      disabled
    >
      Remove editor
    </button>
  </div>
  <select
    slot="target"
    aria-label="Selected roles"
    size="3"
  ></select
></lily-transfer-list>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `source-label` — REQUIRED. aria-label for the source `<section>`.
- `target-label` — REQUIRED. aria-label for the target `<section>`.

## Focus after a move

Mark the button that adds items with `data-transfer-to="target"` and the button that returns them with `data-transfer-to="source"`. The application moves the items. Keep the button enabled while another move is possible. Disable or remove it when the action is complete.

When the button becomes unavailable, focus follows the moved items to the destination listbox or the first available control there. Make each listbox focusable and give it an accessible name. If the application already moved focus, that choice takes priority.

## References

- `components/transfer-list/index.md` (canonical contract)
- WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
- Ant Design Transfer: https://ant.design/components/transfer
