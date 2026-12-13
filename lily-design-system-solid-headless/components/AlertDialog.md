# AlertDialog

A headless modal alert dialog for critical interactions that require user acknowledgment before continuing. Uses the native HTML `<dialog>` element with the ARIA alertdialog role. Distinguished from regular Dialog by the alertdialog role, which signals to assistive technologies that the content requires immediate attention.

Common uses: confirming irreversible actions ("Delete this item?"), warning about unsaved changes, or displaying critical error messages.

## Props

- `class` — string, optional. CSS class name.
- `open` — boolean, default false, bindable. Whether the dialog is visible.
- `title` — string, required. Dialog heading, referenced by aria-labelledby.
- `description` — string, optional. Dialog message, referenced by aria-describedby.
- `children` — JSX.Element, required. Action buttons and additional content.
- `...restProps` — additional HTML attributes spread onto `<dialog>`.

## Usage

```tsx
<AlertDialog
  open={open}
  onChange={setOpen}
  title="Confirm"
  description="Are you sure?"
>
  <button>Yes</button>
  <button>No</button>
</AlertDialog>
```

```tsx
<AlertDialog
  open={showDialog}
  onChange={setShowDialog}
  title="Confirm Deletion"
  description="This action cannot be undone."
>
  <button onClick={handleConfirm}>Yes, delete</button>
  <button onClick={handleCancel}>Cancel</button>
</AlertDialog>
```

```tsx
<AlertDialog
  open={showAlert}
  onChange={setShowAlert}
  title="Session Expired"
>
  <button onClick={() => setShowAlert(false)}>OK</button>
</AlertDialog>
```

## Keyboard

- Escape: closes the dialog (showModal(): the browser fires cancel; the component calls onChange(false))
- Tab: stays inside the dialog (the browser traps it while the dialog is modal)

## Accessibility

- role="alertdialog" signals critical content requiring acknowledgment
- aria-modal="true" indicates modal behavior to assistive technologies
- aria-labelledby references the title element
- aria-describedby references the description element (when present)
- Conditionally rendered with {open && ...} to remove from DOM when closed

## Internationalization

- Title and description come through props
- Action buttons come through children prop
- No hardcoded strings

## References

- WAI-ARIA alertdialog role: https://www.w3.org/TR/wai-aria-1.2/#alertdialog
- WAI-ARIA Alert and Message Dialogs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/
