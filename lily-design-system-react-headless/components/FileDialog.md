# FileDialog

A file dialog provides a modal dialog for file-related operations such as opening, saving, or managing files. It renders a native `<dialog>` element conditionally based on its `open` state, with accessible labelling and keyboard dismissal support.

This component is useful in applications that need custom file operation interfaces, such as file managers, document editors, or content management systems. The consumer provides all dialog content -- file lists, action buttons, and navigation controls -- as children.

## Implementation Notes

- Conditionally renders a `<dialog open>` element only when `open` is true
- Supports controlled component usage for the `open` prop
- Opens the native dialog with `showModal()` and returns focus to the opener when closed
- Sets `tabindex="-1"` to allow the dialog to receive focus programmatically
- Escape requests dismissal with `onChange(false)`. Update `open` in that callback.
- Spreads `restProps` onto the `<dialog>` for consumer customization

## Props

- `label`: string (required) -- accessible name for the dialog, applied as `aria-label`
- `open`: boolean (default: false) -- whether the dialog is visible; controlled
- `onChange` — receives `false` when the user requests dismissal.
- `children`: ReactNode (required) -- dialog content

## Usage

```tsx
<FileDialog
  label="Open file"
  open={isOpen}
  onChange={setIsOpen}
>
  <ul>
    <li>document.txt</li>
    <li>image.png</li>
  </ul>
  <button onClick={() => setIsOpen(false)}>Cancel</button>
</FileDialog>
```

## Keyboard Interactions

Escape dismisses the current dialog. A nested popup gets the first Escape.

## ARIA

- `aria-label={label}` -- provides an accessible name for the dialog
- Native `<dialog>` element -- provides implicit `role="dialog"` semantics

## References

- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
