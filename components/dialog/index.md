# Dialog

A modal or non-modal dialog that overlays the main interface to communicate information or prompt users for input. Dialogs are used for confirmations, alerts, forms, settings, and any interaction that requires focused user attention. Modal dialogs block interaction with the underlying page until dismissed, while non-modal dialogs allow background interaction.

**Status:** stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.

This component uses the native `<dialog>` HTML element with conditional rendering. When `open` is false, the dialog is removed from the DOM entirely. The dialog supports keyboard dismissal via the Escape key and exposes a bindable `open` prop for programmatic control of visibility.

## Implementation Notes

- Renders a native `<dialog>` element conditionally via conditional rendering
- Supports two-way binding on the `open` prop with the parent
- A modal dialog (`modal`, the default) is opened with `.showModal()`, so the browser makes the page behind it inert, traps focus inside, and gives focus back to the opener when it closes; a non-modal one (`modal={false}`) is shown with the `open` attribute. Where `showModal` does not exist (jsdom) it falls back to the `open` attribute, and the catalogs make the page behind inert themselves (Svelte P96-T22; React, Vue, Solid, Angular, Web Components, Blazor and Alpine P96-T31; HTML's drawer, sheet and slide-out-drawer not yet; Nunjucks never falls back): every element beside the path from `<body>` to an open modal gets `inert` and `aria-hidden="true"`, each element's own values are recorded once, and they come back only after the last such modal closes, whatever order the modals close in (P96-T22). The native `cancel` and `close` events (Escape, `<form method="dialog">`) set `open` to false
- `tabindex="-1"` is set on the dialog to ensure it can receive focus and keyboard events
- Escape key handler sets `open` to false and prevents default browser behavior
- The `modal` prop controls whether `aria-modal` is set (defaults to true)
- When `modal` is false, `aria-modal` is omitted entirely (set to `undefined`)
- Accepts a `children` slot for dialog content including buttons, forms, or text
- Spreads `restProps` onto the `<dialog>` element for consumer customization

## Props

- `open`: boolean (default: false) -- whether the dialog is visible; bindable
- `label`: string (required) -- accessible name for the dialog
- `modal`: boolean (default: true) -- whether the dialog behaves as a modal
- `dismissible`: boolean (default: true) -- when false, Escape and the native `cancel` request leave it open
- `initialFocus`: element or function returning one (optional) -- where focus goes on opening
- `returnFocus`: element or function returning one (optional) -- where focus goes on closing, instead of the opener
- `closeOnBackdrop`: boolean (default: false) -- when true, a click on the backdrop of a modal closes it and sets `open` to false, as Escape does (not when `dismissible` is false). The press must start on the backdrop too, so a text selection dragged out of the dialog does not close it. Off by default, so a stray click does not lose what the person typed (tasks.md P85-T16). Every web catalog has it: a prop or property, `CloseOnBackdrop` in Blazor, and `data-close-on-backdrop` in HTML, Nunjucks and Alpine.js
- `children`: slot (required) -- dialog body content

## Usage

Modal dialog with a form:

```svelte
<button onclick={() => (showDialog = true)}>Edit profile</button>

<Dialog
  label="Edit profile"
  open={showDialog}
>
  <form>
    <label for="display-name">Display name</label>
    <input
      id="display-name"
      type="text"
      value={displayName}
    />

    <label for="bio">Bio</label>
    <textarea id="bio">{bio}</textarea>

    <button
      type="button"
      onclick={() => (showDialog = false)}>Cancel</button
    >
    <button type="submit">Save</button>
  </form>
</Dialog>
```

Non-modal dialog for supplementary information:

```svelte
<Dialog
  label="Release notes"
  open={showNotes}
  modal={false}
>
  <p>Version 2.4 includes performance improvements and accessibility fixes.</p>
  <button onclick={() => (showNotes = false)}>Close</button>
</Dialog>
```

## Keyboard Interactions

- Escape: closes the dialog by setting `open` to false

## ARIA

- `role="dialog"` -- provided natively by the `<dialog>` element
- `aria-label="{label}"` -- provides an accessible name for the dialog
- `aria-modal="true"` -- present when the `modal` prop is true, indicating the dialog traps focus and blocks background interaction
- `tabindex="-1"` -- allows the dialog element itself to receive focus for keyboard event handling

## When to Use

- Use for modal or non-modal dialogs that present forms, detailed content, or multi-step workflows.
- Use when users need to complete a focused task without leaving the current page context, such as editing a profile or configuring settings.
- Use with `aria-label` to provide an accessible name and with `aria-modal` for modal focus trapping.
- Use the `modal` prop set to `false` for supplementary information that does not require blocking background interaction.

## When Not to Use

- Do not use for simple yes/no confirmations -- use AlertDialog for acknowledgment-style interactions.
- Do not use for brief tooltip-style information -- use Tooltip or Popover instead.
- Do not use when the content could be shown inline without an overlay -- avoid unnecessary modals.
- Do not use for persistent side panels -- use Drawer or Sheet instead.

## Headless

This headless component provides a native `<dialog>` element with conditional rendering, accessible labeling via `aria-label`, modal/non-modal support via `aria-modal`, keyboard dismissal with Escape, and two-way binding on the `open` prop. The consumer provides all visual styling, backdrop appearance, positioning, and dialog content.

## Styles

The headless component includes no CSS and renders `.dialog` for targeting. A Lily reference theme exposes
`--lily-dialog-background`, `--lily-dialog-color`, `--lily-dialog-border-color`, and
`--lily-dialog-border-radius`, defaulting to the surface, text, border, and large-radius tokens.

## Testing

- Verify the component renders a `<dialog>` element with class `dialog`
- Verify role="dialog"`-- provided natively by the`<dialog>` element
- Verify aria-label="{label}"` -- provides an accessible name for the dialog
- Verify keyboard interactions work correctly
- Verify pass-through attributes are applied

## Advice

- **Designers**: Include a clear close or cancel affordance in every dialog. For modal dialogs, dim the background to communicate that the main content is not interactive.
- **Developers**: Manage focus carefully -- move focus into the dialog when it opens and return it to the trigger element when it closes. Use the `modal` prop to control `aria-modal` behavior.

## Related components

- `alert-dialog` — a modal dialog for urgent messages requiring user acknowledgment
- `popconfirm-dialog` — a popover dialog with confirm and cancel buttons
- `file-dialog` — a dialog for browsing and selecting files
- `drawer` — a panel that slides in from the edge of the screen
- `sheet` — a panel that slides in from a screen edge as an overlay

## Known limitations

- **Inside a part of the page that something else has hidden.** A modal opens above an ancestor marked `inert` and works
  there. It cannot escape `display: none`, where it is open but not drawn, nor `aria-hidden="true"`, which it inherits, so a
  screen reader may skip it. Another library's modal manager can set either on the app's root. Render the dialog outside
  that part, for example in the root layout, and open it through shared state. Lily offers no portal prop: the browser's top
  layer already draws a modal above everything, wherever it is written.

## References

- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
- WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog

---

Lily™ and Lily Design System™ are trademarks.
