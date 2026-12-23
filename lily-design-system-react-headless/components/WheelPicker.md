# WheelPicker

A single-select listbox, vertical by default, where the selection follows the cursor, for choosing one of a short list by scrolling, typing or clicking.

Full documentation: [components/wheel-picker/index.md](../../components/wheel-picker/index.md).

For a picker outside its form, pass the form’s ID in `form`. Reset restores the initial value and clears the type-ahead prefix. Changing `form` transfers reset handling to the new owner.

## Props

- `className`: string (optional) -- appended to `wheel-picker`
- `label`: string (required) -- accessible name of the listbox
- `options`: `{ value, label, disabled? }[]` (required)
- `value`: string -- the selected option's value (controlled: update it in `onChange`)
- `onChange`: `(value: string) => void` -- called once per change
- `loop`: boolean (default `false`), `pageSize`: number (default `5`), `disabled`: boolean (default `false`), `orientation`: `"vertical"` | `"horizontal"` (default `"vertical"`), `name`: string (hidden input for forms, disabled with the picker; a form reset restores the first value through `onChange`), `form`: string (the id of a form elsewhere)
- `...restProps`: spread onto the root `<div>`

## Usage

```tsx
import { useState } from "react";
import WheelPicker, { type WheelOption } from "./WheelPicker";

// months: the month names in the reader's language, from Intl.DateTimeFormat.
export function MonthWheel({ months }: { months: WheelOption[] }) {
  const [month, setMonth] = useState("2");
  return (
    <WheelPicker
      label="Month"
      options={months}
      value={month}
      onChange={setMonth}
    />
  );
}
```

The keyboard model is `wheel-picker.ts`, a copy of `shared/wheel-picker.ts`.
