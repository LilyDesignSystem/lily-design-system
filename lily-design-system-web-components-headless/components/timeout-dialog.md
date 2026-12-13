# TimeoutDialog

A native `<dialog role="alertdialog">` warning users before session timeout. Unlike Dialog, this component does not auto-close on Escape — the canonical contract makes that a deliberate consumer choice (usually wired to "Stay signed in" or "Sign out"), so Escape only dispatches a "lily-cancel" CustomEvent, leaving the `open` attribute untouched.

- Element: `<lily-timeout-dialog>`

## Usage

From the Storybook story, `components/timeout-dialog.stories.ts`.

```html
<lily-timeout-dialog
  title="Session timeout"
  remaining-seconds="60"
  open
  ><p>You will be signed out soon.</p>
  <button type="button">Stay signed in</button
  ><button type="button">Sign out</button></lily-timeout-dialog
>
```

## Attributes

- `open` — presence-based boolean; bindable.
- `title` — REQUIRED. Rendered in `<p>``<strong>`, referenced by aria-labelledby.
- `remaining-seconds` — seconds remaining before timeout; exposed as data-remaining-seconds on the rendered dialog so consumer CSS/JS can show the countdown. The consumer drives the countdown clock and its own action buttons (e.g. "Stay signed in", "Sign out") as children.

## References

- `components/timeout-dialog/index.md` (canonical contract)
