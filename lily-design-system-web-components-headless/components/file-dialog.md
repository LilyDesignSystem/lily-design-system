# FileDialog

A native `<dialog>`, shown/hidden via its own `open` attribute (not `.showModal()`, matching this catalog's Dialog and every other framework's port). A dialog for browsing and selecting files — the consumer supplies the actual file-picking UI as light-DOM children.

- Element: `<lily-file-dialog>`

## Usage

From the Storybook story, `components/file-dialog.stories.ts`.

```html
<lily-file-dialog
  label="Choose a file"
  open
  ><ul>
    <li>report.pdf</li>
    <li>photo.jpg</li>
  </ul></lily-file-dialog
>
```

## Attributes

- `open` — presence-based boolean; bindable.
- `label` — REQUIRED. Accessible name, via aria-label.

aria-modal is always "true" for this component (unlike the plain Dialog, FileDialog has no non-modal mode in its canonical contract).

## Keyboard

Escape closes (removes the `open` attribute) and fires a bubbling, composed "lily-close" CustomEvent.

## References

- `components/file-dialog/index.md` (canonical contract)
