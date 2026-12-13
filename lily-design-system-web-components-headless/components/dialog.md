# Dialog

A native `<dialog>`. When `modal` is true (default), calls `.showModal()` via ModalDialogState for top-layer modality, native focus trapping, and focus return to the opener (falling back to the `open` attribute when `.showModal()` is unavailable, such as in jsdom). Non-modal dialogs use the `open` attribute directly.

- Element: `<lily-dialog>`

## Usage

From the Storybook story, `components/dialog.stories.ts`.

```html
<lily-dialog
  label="Settings"
  open
  ><p>Dialog content.</p></lily-dialog
>
```

## Attributes

- `open` — presence-based boolean; bindable (`el.toggleAttribute("open")` works both ways: setting/removing it shows/hides the dialog, and the component's own close paths (Escape) remove it in turn).
- `label` — REQUIRED. Accessible name, via aria-label.
- `modal` — "true" | "false", default true (absent = true). Controls whether aria-modal is rendered at all; when false, aria-modal is omitted entirely rather than set to "false".

## Keyboard

Escape closes (removes the `open` attribute) and fires a bubbling, composed "lily-close" CustomEvent.

## References

- `components/dialog/index.md` (canonical contract)
