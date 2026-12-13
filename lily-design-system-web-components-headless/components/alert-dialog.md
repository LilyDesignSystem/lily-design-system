# AlertDialog

A native `<dialog role="alertdialog">` for critical content requiring acknowledgment — distinct from Dialog by role and by NOT handling Escape itself: the canonical contract makes focus trapping and Escape the consumer's responsibility here, because an alert dialog's whole point is that dismissing it is a deliberate choice, not a reflex.

- Element: `<lily-alert-dialog>`

## Usage

From the Storybook story, `components/alert-dialog.stories.ts`.

```html
<lily-alert-dialog
  title="Delete item"
  description="This cannot be undone."
  open
></lily-alert-dialog>
```

## Attributes

- `open` — presence-based boolean; bindable.
- `title` — REQUIRED. Rendered in `<p>``<strong>`, referenced by aria-labelledby.
- `description` — optional. Rendered in a `<p>`, referenced by aria-describedby when present.

## References

- `components/alert-dialog/index.md` (canonical contract)
