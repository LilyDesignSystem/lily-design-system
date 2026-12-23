# Dialog

A modal or non-modal dialog that overlays the main interface to communicate information or prompt users for input. Dialogs are used for confirmations, alerts, forms, settings, and any interaction that requires focused user attention. Modal dialogs block interaction with the underlying page until dismissed, while non-modal dialogs allow background interaction.

This component uses the native `<dialog>` HTML element with conditional rendering. When `open` is false, the dialog is removed from the DOM entirely. The dialog supports keyboard dismissal via the Escape key and exposes a controlled `open` prop for programmatic control of visibility.

## Implementation Notes

- Renders a native `<dialog>` element conditionally when `open` is true
- Supports controlled component usage for the `open` prop
- Modal dialogs use `showModal()`. Non-modal dialogs use the `open` attribute. Where `showModal()` is unavailable, the fallback makes background elements inert, including siblings along the path through shadow hosts.
- `tabindex="-1"` is set on the dialog to ensure it can receive focus and keyboard events
- Escape dismisses the innermost dismissible dialog unless a popup or text composition is using that key. Set `dismissible={false}` to require an explicit action.
- A changed `open` prop is applied in the same render and the dialog is shown before paint (`useLayoutEffect`), so a key press straight after opening, such as Escape, is the dialog's, never the page's behind it (tasks.md P96-T53)
- The `modal` prop controls whether `aria-modal` is set (defaults to true)
- When `modal` is false, `aria-modal` is omitted entirely (set to `undefined`)
- Accepts a `children` ReactNode for dialog content including buttons, forms, or text
- Spreads `restProps` onto the `<dialog>` element for consumer customization

## Props

- `open`: boolean (default: false) -- whether the dialog is visible; controlled
- `label`: string (required) -- accessible name for the dialog
- `modal`: boolean (default: true) -- whether the dialog behaves as a modal
- `closeOnBackdrop`: boolean (default: false) -- a click on the backdrop closes it; the press must start there too, and never when `dismissible` is false
- `initialFocus`: HTMLElement or `() => HTMLElement` (optional) -- where focus goes on opening, instead of the first focusable element
- `returnFocus`: HTMLElement or `() => HTMLElement` (optional) -- where focus goes on closing, instead of the element that opened it (tasks.md P96-T53)
- `children`: ReactNode (required) -- dialog body content

## Usage

```tsx
import { useState } from "react";
import Dialog from "./Dialog";

export function ConfirmAction({ onConfirm }: { onConfirm: () => void }) {
  const [showDialog, setShowDialog] = useState(false);
  return (
    <>
      <button onClick={() => setShowDialog(true)}>Open Dialog</button>
      <Dialog
        label="Confirm action"
        open={showDialog}
        onChange={setShowDialog}
      >
        <p>Are you sure you want to proceed?</p>
        <button onClick={() => setShowDialog(false)}>Cancel</button>
        <button
          onClick={() => {
            onConfirm();
            setShowDialog(false);
          }}
        >
          Confirm
        </button>
      </Dialog>
    </>
  );
}
```

```tsx
{
  /* Non-modal dialog */
}
<Dialog
  label="Notification"
  open={showNotice}
  onChange={setShowNotice}
  modal={false}
>
  <p>Your file has been saved.</p>
</Dialog>;
```

## Keyboard Interactions

The browser moves focus inside the modal. Use `initialFocus` to choose a control or a heading with `tabIndex={-1}`. If the target is unavailable, the fallback skips disabled controls, hidden content and closed details. Closing returns focus to the opener or the supplied `returnFocus` target. When replacing a list row, keep its button ID stable so the dialog can find the new button in the same document or shadow root.

The dialog calls your `onKeyDown` and `onCancel` handlers before dismissing. Call `event.preventDefault()` in either handler to keep it open. An `onClose` listener can observe a native close without preventing the `onChange(false)` notification.

A nested dialog handles its own cancel and close events. A popup inside a dialog takes the first Escape. A further Escape dismisses the dialog if `dismissible` is enabled.

## ARIA

- `role="dialog"` -- provided natively by the `<dialog>` element
- `aria-label="{label}"` -- provides an accessible name for the dialog
- `aria-modal="true"` -- present when the `modal` prop is true, indicating the dialog traps focus and blocks background interaction
- `tabindex="-1"` -- allows the dialog element itself to receive focus for keyboard event handling

## References

- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
- WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog
