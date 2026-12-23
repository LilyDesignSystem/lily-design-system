# TimeoutDialog

A session warning displayed as a native modal `alertdialog`. The element stays mounted when closed. The application owns the countdown and the actions that extend or end the session.

## Usage

```tsx
import { useState } from "react";
import TimeoutDialog from "./TimeoutDialog";

export default function SessionWarning() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
      >
        Show warning
      </button>
      <TimeoutDialog
        label="Session expiring"
        open={open}
        onChange={setOpen}
      >
        <p>Your session will expire in one minute.</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
        >
          Dismiss warning
        </button>
      </TimeoutDialog>
    </>
  );
}
```

## Behavior

- Give the warning a translated `label` or use `aria-labelledby` to point to its heading.
- Focus moves into the dialog on opening and returns to the opener on closing.
- Set `dismissible={false}` to prevent Escape from dismissing a mandatory warning. Include an explicit way to respond.
- A native close reports `onChange(false)`. The optional `onCancel` and `onClose` handlers receive events for this dialog only. Closing a nested dialog leaves the warning open.

## References

- [WAI-ARIA Alert Dialog Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/)
