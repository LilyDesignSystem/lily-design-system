# TreeSelect

Choose one or more leaves from a hierarchy. Multiple branches can stay open. The trigger is a button with `role="combobox"` that controls a tree in a manual popover.

While disabled, the control reports a collapsed panel even when `expanded` is set. Call `preventDefault()` in the trigger’s `onClick` to cancel opening.

## Field accessibility

The control receives `aria-describedby`, `aria-invalid` and `aria-errormessage`. Without `label`, `labelledBy` or `inputId`, use `aria-label` or `aria-labelledby` to name it. A wrapper with an explicit role keeps its own ARIA attributes.

## Usage

```tsx
import { useState } from "react";
import TreeSelect from "./TreeSelect";

export default function TopicPicker() {
  const [value, setValue] = useState("");
  return (
    <TreeSelect
      label="Topics"
      placeholder="Choose topics"
      multiple
      value={value}
      onSelect={({ selected }) => setValue(selected.join(", "))}
    >
      <ul
        role="tree"
        aria-label="Topics"
      >
        <li
          role="treeitem"
          aria-expanded="false"
        >
          Arts
          <ul role="group">
            <li role="treeitem">Books</li>
            <li role="treeitem">Music</li>
          </ul>
        </li>
      </ul>
    </TreeSelect>
  );
}
```

## Props

- Name the trigger with `label`, an external label targeting `inputId`, or `labelledBy`.
- `value` supplies the text displayed on the trigger. An empty value shows `placeholder`.
- `onSelect` receives the chosen leaf's `value`, the `path` from its ancestors to that leaf, and `selected` in tree order. Set `data-value` on an item to report a code in place of its own text.
- With `multiple`, choosing an item toggles its selection and leaves the tree open. Single selection closes it.
- `expanded` sets the open state. Use `onExpandedChange` to follow opening and closing by keyboard or pointer.
- `disabled` disables the trigger. `onClick` runs on trigger clicks. Additional HTML attributes go on the wrapping div.

## Keyboard and accessibility

Arrow Down opens the tree and focuses the selected item or the first available item. Up and Down wrap. Home and End jump to the first and last choices. Right expands a branch, then moves into it. Left collapses it or moves to its parent. These horizontal keys swap in right-to-left layouts.

Enter and Space toggle a branch or choose a leaf. Escape returns focus to the trigger. Moving focus outside closes the popup.
