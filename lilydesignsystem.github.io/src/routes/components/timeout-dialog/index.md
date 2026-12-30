# TimeoutDialog

A modal dialog warning users before session timeout, giving them a clear chance to keep working before unsaved data is lost or they are signed out.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The component is built on the native `<dialog>` element opened via `showModal()` so that focus is trapped and the rest of the page becomes inert. It uses `role="alertdialog"` so screen readers announce the warning as an interruption that requires immediate attention. The consumer owns everything else: the clock, the countdown words, the renewal request and what its answer means. The component has no timer, no countdown prop and no extend or sign-out callback; it shows the consumer's content in a modal while `open` is true.

Common in services that hold sensitive data (banking, government, healthcare) where automatic sign-out is a regulatory requirement, but where the user still deserves an opportunity to extend the session before being kicked out.

## Implementation Notes

- Renders a native `<dialog>` that is always in the DOM and is opened with `showModal()` while `open` is true, so the page behind is inert and focus stays inside
- `role="alertdialog"` ensures assistive technology announces it as an interruption
- One slot (`children`) holds everything inside: the heading, the warning, the countdown and the buttons, all the consumer's
- The consumer owns the clock, the countdown words, the renewal request and its outcome: the component starts, stops and announces nothing, and has no extend or sign-out callback (2026-12-01, P58-T2: the contract named `title`, `remainingSeconds`, `onExtend` and `onSignOut`, which no library implemented)
- Common buttons are "Stay signed in" (asks the service to extend the session) and "Sign out"; show the session as extended only when the service says so
- Closing (`open` false, or Escape) calls `close()`, and the browser returns focus to the element focused before it opened
- Worked example: `/dialog-flow` in the SvelteKit app, with a controlled clock, a simulated renewal and `e2e/timeout-dialog.spec.ts`

## Props

| Prop           | Type            | Default | Description                                                              |
| -------------- | --------------- | ------- | ------------------------------------------------------------------------ |
| `label`        | string          | —       | Accessible name (`aria-label`); or pass `aria-labelledby`                |
| `open`         | boolean         | false   | Shows the modal while true; Escape closes it without writing `open` back |
| `children`     | slot (required) | —       | The heading, warning, countdown and buttons                              |
| `...restProps` | HTML attributes | —       | Spread onto the root `<dialog>`                                          |

## Usage

```html
<!-- What every library renders; open it with showModal() while the warning is due. -->
<dialog
  class="timeout-dialog"
  role="alertdialog"
  aria-labelledby="timeout-title"
  aria-describedby="timeout-message"
>
  <h2 id="timeout-title">You will be signed out soon</h2>
  <p id="timeout-message">
    You will be signed out in <span>0:45</span>. Your notes will be kept if you stay.
  </p>
  <button type="button">Stay signed in</button>
  <button type="button">Sign out</button>
  <p role="status">You will be signed out in 1 minute</p>
</dialog>
```

In a library, pass `open` and put the same content in the component's children (`<TimeoutDialog open={warning} aria-labelledby="timeout-title">…</TimeoutDialog>`). The countdown, the buttons' actions and the live region's words are yours: update the visible time every second, and the status only at a few chosen moments. Close the dialog only when the service confirms the extension; on a refusal or once the session has ended, say so in the dialog. See `/dialog-flow` in the SvelteKit examples app. The label packs have the heading, a message and the two button names: `timeoutDialogMessages(pack)`.

## Keyboard Interactions

- Tab / Shift+Tab cycles between focusable elements inside the dialog (focus trap)
- Escape: closes the dialog (native `cancel`); the consumer decides what that means for the session, and never treats it as an extension
- Enter: activates the focused button (native browser behaviour)

## ARIA

- `role="alertdialog"` identifies this as an interruption requiring user attention
- Named by `label` (`aria-label`), or by passing `aria-labelledby` (and `aria-describedby`) through the rest props to the consumer's heading and message
- A countdown that changes every second is not a live region; announce the time left at a few chosen moments in a separate polite live region

## When to Use

- Warning users before an inactive session ends, giving them a chance to extend it
- Any context where automatic timeout is a security or data-integrity requirement

## When Not to Use

- Use `AlertDialog` for non-timeout urgent confirmations
- Use `Dialog` for general modal content without alert semantics
- **Misuse:** a countdown shorter than the user can read and act on, or a session limit with no way to extend it. WCAG 2.2.1 requires a warning, a way to extend and enough time (at least 20 seconds to respond, extendable at least ten times).

## Headless

This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.

## Styles

The component renders with `.timeout-dialog` as the root class. No default styles are included.

## Related components

- `dialog` — generic modal dialog
- `alert-dialog` — modal dialog for urgent confirmations

## Known limitations

None known.

## References

- [MDN dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog)
- [WAI-ARIA alertdialog role](https://www.w3.org/TR/wai-aria-1.2/#alertdialog)

---

Lily™ and Lily Design System™ are trademarks.
