# PopconfirmDialog

A non-modal popover dialog with confirm and cancel buttons (e.g. "Are you sure?"). Its canonical HTML tag is a plain `<div role="alertdialog">` — not a native `<dialog>` — matching every framework's port (unlike Dialog/AlertDialog, Popconfirm floats next to its trigger rather than engaging modal semantics). The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-popconfirm-dialog>`

## Usage

From the Storybook story, `components/popconfirm-dialog.stories.ts`.

```html
<lily-popconfirm-dialog
  open
  title="Delete this item?"
  description="This action cannot be undone."
  confirm-label="Delete"
  cancel-label="Cancel"
></lily-popconfirm-dialog>
```

## Attributes

- `open` — presence-based boolean; bindable. The `hidden` attribute reflects !open.
- `title` — REQUIRED. Rendered in `<h2 class="popconfirm-dialog-title">`, referenced by aria-labelledby.
- `description` — optional. Rendered in `<p class="popconfirm-dialog-description">`, referenced by aria-describedby when present.
- `confirm-label` — REQUIRED. Text for the confirm button.
- `cancel-label` — REQUIRED. Text for the cancel button.

Fires bubbling, composed "lily-confirm" / "lily-cancel" CustomEvents when the respective button is activated.

## References

- `components/popconfirm-dialog/index.md` (canonical contract)
- WAI-ARIA Alert Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/
- Ant Design Popconfirm: https://ant.design/components/popconfirm
