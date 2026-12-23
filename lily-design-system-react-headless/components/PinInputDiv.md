# PinInputDiv

A group of single-digit fields for a short numeric code. Each accepts the digits 0 through 9. For a single field with one-time-code autofill, use OneTimePasswordInput.

## Usage

```tsx
import { useState } from "react";
import PinInputDiv from "./PinInputDiv";

export function PinEntry() {
  const [pin, setPin] = useState("");
  return (
    <PinInputDiv
      label="Enter code"
      length={4}
      digitLabel={(position, length) => `Digit ${position} of ${length}`}
      value={pin}
      onChange={setPin}
    />
  );
}
```

## Props

- `label` names the group. You can also point `aria-labelledby` at a visible label.
- `digitLabel(position, length)` supplies each field's accessible name using a one-based position. A missing or blank digit label falls back to the group name.
- `length` defaults to four. Reducing it discards trailing boxes. Increasing it adds empty boxes.
- `value` supplies an initial code or replaces it when changed. Omit it to keep edits local.
- `onChange(code)` receives the combined digits, including leading zeros. Empty boxes contribute no characters. A parent can pass this value back without moving digits across a gap.
- `disabled` disables all fields. Additional HTML attributes go on the group.

## Editing

Typing a digit advances to the next box. Pasting a numeric string fills consecutive boxes from the focused position, up to the end of the group. Backspace clears the current digit or moves back and clears the previous digit when the current box is empty.

Left and Right move in the writing direction. Tab follows the browser's normal focus order. A form reset restores the initial code in the current number of boxes, unless the reset is cancelled.

## References

- [WAI-ARIA Group Role](https://www.w3.org/TR/wai-aria-1.2/#group)
