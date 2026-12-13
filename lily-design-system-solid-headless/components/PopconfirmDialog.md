# PopconfirmDialog

A popover dialog with confirm and cancel buttons (e.g. "Are you sure?"). Unlike Dialog/AlertDialog this one is NOT modal — it floats next to its trigger and aria-modal="false". Stable IDs for the title and description are generated with `createUniqueId()` so aria-labelledby and aria-describedby work across renders.

## Props

- `class` — string, optional. CSS class name.
- `open` — boolean, default false. Whether the dialog is visible.
- `title` — string, REQUIRED. Heading text.
- `description` — string, optional. Body text.
- `confirmLabel` — string, REQUIRED. Confirm button text.
- `cancelLabel` — string, REQUIRED. Cancel button text.
- `onConfirm` — (event: MouseEvent) => void, optional.
- `onCancel` — (event: MouseEvent) => void, optional.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<PopconfirmDialog
  open={isOpen}
  title="Delete this item?"
  description="This cannot be undone."
  confirmLabel="Delete"
  cancelLabel="Cancel"
  onConfirm={handleDelete}
  onCancel={handleClose}
/>
```

## Accessibility

- role="alertdialog", aria-modal="false"
- aria-labelledby points at the title `<h2>`
- aria-describedby points at the description `<p>` (only when present)

## Internationalization

- title, description, confirmLabel, cancelLabel are all consumer-supplied.

## References

- Ant Design Popconfirm: https://ant.design/components/popconfirm
- WAI-ARIA Alertdialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/
