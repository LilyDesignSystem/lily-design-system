# FileDialog

A modal dialog for file-related operations such as opening, saving, or managing files. Renders a native `<dialog>` element conditionally based on the open state, with accessible labeling and Escape key dismissal. Useful in file managers, document editors, and content management systems where the consumer provides file lists, action buttons, and navigation as children.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the dialog.
- `open` — boolean, default false. Whether the dialog is visible; bindable.
- `children` — JSX.Element, required. Dialog content.
- `...restProps` — additional HTML attributes spread onto the `<dialog>` element.

## Usage

```tsx
<FileDialog
  label="Open file"
  open={open}
  onChange={setOpen}
>
  Content
</FileDialog>
```

```tsx
<FileDialog
  label="Open file"
  open={open}
  onChange={setOpen}
>
  <ul>
    <li>document.txt</li>
    <li>image.png</li>
  </ul>
  <button onClick={() => setOpen(false)}>Cancel</button>
</FileDialog>
```

## Keyboard

- Escape: closes the dialog by setting open to false

## Accessibility

- aria-label provides the accessible name
- Native `<dialog>` element provides implicit role="dialog"
- tabindex="-1" allows programmatic focus management

## Internationalization

- The label prop accepts any string; consumers provide localized text

## References

- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
