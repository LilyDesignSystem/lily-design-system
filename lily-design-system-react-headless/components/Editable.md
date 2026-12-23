# Editable

Click the value or use Enter or Space to edit it. Enter commits the draft and Escape discards it. Focus returns to the button in either case. During text composition these keys remain available to the input method.

A form reset restores the latest committed value and leaves the editor open. Cancelling the reset keeps the draft. A disabled fieldset disables both modes. Cancelling the button click prevents editing.

## Usage

```tsx
<Editable
  label="Document title"
  value="Budget"
/>
```

## Managing edits

Use `value` for the saved text and `editing` for edit mode. Changes to either prop are reflected before the next interaction. A new saved value starts a fresh draft.

Use `onValueChange` to observe commits and `onEditingChange` to observe mode changes. Supplying a prop and its matching callback gives the parent control of that state. For example, to store the text while letting the component manage edit mode, use the following pattern.

```tsx
import { useState } from "react";
import Editable from "./Editable";

export default function Title() {
  const [title, setTitle] = useState("Budget");
  return (
    <Editable
      label="Document title"
      value={title}
      onValueChange={setTitle}
    />
  );
}
```

## Accessibility

Name the control with `label` or `labelledBy`. The display button includes its visible value in its name. An external label can target the input through `inputId`. The `disabled` prop disables both modes. Additional HTML attributes go on the wrapper.
