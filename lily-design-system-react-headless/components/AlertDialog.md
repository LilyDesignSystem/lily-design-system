# AlertDialog

An alert dialog is a modal dialog that interrupts the user's workflow to
communicate critical information and require a response. Unlike regular dialogs,
alert dialogs demand immediate attention -- they are used for important warnings,
confirmations of destructive actions, or error conditions that must be
acknowledged before the user can continue.

Alert dialogs are distinguished from standard dialogs by the `alertdialog` ARIA
role, which signals to assistive technologies that the content requires the
user's immediate attention. Common uses include confirming irreversible actions
(e.g., "Delete this item?"), warning about unsaved changes, or displaying
critical error messages that require acknowledgment.

## Implementation Notes

- Opens the native `<dialog>` as a modal. Use `onChange` to update the parent’s `open` state.
- `role="alertdialog"` distinguishes from regular dialogs -- indicates critical content requiring acknowledgment
- Controlled `open` prop for managing dialog visibility
- Conditionally rendered to remove from DOM when closed
- `aria-modal="true"` signals modal behavior to assistive technologies
- Title rendered in a `<p><strong>` element, or a heading with `headingLevel`, referenced by `aria-labelledby`
- Class hooks: `alert-dialog-content`, `alert-dialog-title` and `alert-dialog-description`
- Description rendered in a `<p>` element, referenced by `aria-describedby` when present
- Focus stays inside the modal. When a confirmation opens over another dialog, cancelling it leaves the underlying dialog open.

## Props

- `open`: boolean (default: false, controlled) -- whether the dialog is visible
- `title`: string (required) -- dialog heading, referenced by aria-labelledby
- `description`: string (optional) -- dialog message, referenced by aria-describedby
- `headingLevel`: 1 to 6 (optional) -- renders the title as a heading of this level, where the page's outline should include it
- `dismissible`: boolean (default: true) -- false refuses Escape, for a decision that must be answered with a button
- `initialFocus`: HTMLElement or `() => HTMLElement` (optional) -- where focus goes on opening; for a destructive action, the least destructive button
- `returnFocus`: HTMLElement or `() => HTMLElement` (optional) -- where focus goes on closing, instead of the element that opened it
- `children`: ReactNode -- action buttons and additional content
- `...restProps`: Any additional HTML attributes

## Usage

Basic confirmation dialog:

```tsx
import { useState } from "react";
import AlertDialog from "./AlertDialog";

export function DeleteItem() {
  const [showDialog, setShowDialog] = useState(false);

  function handleConfirm() {
    // perform action
    setShowDialog(false);
  }

  return (
    <>
      <button onClick={() => setShowDialog(true)}>Delete item</button>
      <AlertDialog
        open={showDialog}
        onChange={setShowDialog}
        title="Confirm Deletion"
        description="Are you sure you want to delete this item? This action cannot be undone."
      >
        <button onClick={handleConfirm}>Yes, delete</button>
        <button onClick={() => setShowDialog(false)}>Cancel</button>
      </AlertDialog>
    </>
  );
}
```

Simple acknowledgment dialog without description:

```tsx
import { useState } from "react";
import AlertDialog from "./AlertDialog";

const [showAlert, setShowAlert] = useState(false);

<AlertDialog
  open={showAlert}
  onChange={setShowAlert}
  title="Session Expired"
>
  <button onClick={() => setShowAlert(false)}>OK</button>
</AlertDialog>;
```

## Keyboard Interactions

- Escape: asks to close through `onChange(false)`, unless `dismissible` is false; an open popup inside takes the first Escape
- Tab: stays inside the dialog, which the browser does for a modal

## ARIA

- `role="alertdialog"`
- `aria-modal="true"`
- `aria-labelledby` references the title element
- `aria-describedby` references the description element (when present)

## References

- WAI-ARIA alertdialog role: https://www.w3.org/TR/wai-aria-1.2/#alertdialog
- WAI-ARIA Alert and Message Dialogs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/
