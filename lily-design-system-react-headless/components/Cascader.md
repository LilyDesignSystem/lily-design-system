# Cascader

Choose a leaf from a hierarchy. Expanding a branch closes its siblings. The trigger is a button with `role="combobox"` that controls a tree in a manual popover.

While disabled, the control reports a collapsed panel even when `expanded` is set. Call `preventDefault()` in the trigger’s `onClick` to cancel opening.

## Field accessibility

The control receives `aria-describedby`, `aria-invalid` and `aria-errormessage`. Without `label`, `labelledBy` or `inputId`, use `aria-label` or `aria-labelledby` to name it. A wrapper with an explicit role keeps its own ARIA attributes.

## Usage

```tsx
import { useState } from "react";
import Cascader from "./Cascader";

export default function RegionPicker() {
  const [value, setValue] = useState("");
  return (
    <Cascader
      label="Region"
      placeholder="Choose a region"
      value={value}
      onSelect={({ path }) => setValue(path.join(" / "))}
    >
      <ul
        role="tree"
        aria-label="Regions"
      >
        <li
          role="treeitem"
          aria-expanded="false"
        >
          Canada
          <ul role="group">
            <li role="treeitem">Alberta</li>
            <li role="treeitem">Ontario</li>
          </ul>
        </li>
      </ul>
    </Cascader>
  );
}
```

## Props

- Name the trigger with `label`, an external label targeting `inputId`, or `labelledBy`.
- `value` supplies the text displayed on the trigger. An empty value shows `placeholder`.
- `onSelect` receives the chosen leaf's `value`, the `path` from its ancestors to that leaf, and `selected` in tree order. Set `data-value` on an item to report a code in place of its own text.
- `expanded` sets the open state. Use `onExpandedChange` to follow opening and closing by keyboard or pointer.
- `disabled` disables the trigger. `onClick` runs on trigger clicks. Additional HTML attributes go on the wrapping div.

## Keyboard and accessibility

Arrow Down opens the tree and focuses the selected item or the first available item. Up and Down wrap. Home and End jump to the first and last choices. Right expands a branch, then moves into it. Left collapses it or moves to its parent. These horizontal keys swap in right-to-left layouts.

Enter and Space toggle a branch or choose a leaf. Escape returns focus to the trigger. Moving focus outside closes the popup.
