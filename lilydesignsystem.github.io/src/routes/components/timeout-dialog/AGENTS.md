# TimeoutDialog

## Metadata

- Component: timeout-dialog
- PascalCase: TimeoutDialog
- Description: a modal dialog warning users before session timeout
- Purpose: Warns the user that their session is about to end and lets them extend it, so they do not lose their work. It gives enough time to answer and a way to keep going.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <dialog>
- CSS class: .timeout-dialog
- Interactive: yes

## Key Behaviors

- Renders a native `<dialog>` that is always in the DOM and is opened with `showModal()` while `open` is true, so the page behind is inert and focus stays inside
- `role="alertdialog"` ensures assistive technology announces it as an interruption
- One slot (`children`) holds everything inside: the heading, the warning, the countdown and the buttons, all the consumer's
- The consumer owns the clock, the countdown words, the renewal request and its outcome: the component starts, stops and announces nothing, and has no extend or sign-out callback (2026-12-01, P58-T2: the contract named `title`, `remainingSeconds`, `onExtend` and `onSignOut`, which no library implemented)
- Common buttons are "Stay signed in" (asks the service to extend the session) and "Sign out"; show the session as extended only when the service says so
- Closing (`open` false, or Escape) calls `close()`, and the browser returns focus to the element focused before it opened
- Worked example: `/dialog-flow` in the SvelteKit app, with a controlled clock, a simulated renewal and `e2e/timeout-dialog.spec.ts`

## ARIA

- `role="alertdialog"` identifies this as an interruption requiring user attention
- `aria-modal="true"`, as it opens with `showModal()` (Nunjucks writes it with `modal`)
- Named by `label` (`aria-label`), or by passing `aria-labelledby` (and `aria-describedby`) through the rest props to the consumer's heading and message
- A countdown that changes every second is not a live region; announce the time left at a few chosen moments in a separate polite live region

## Keyboard

- Tab / Shift+Tab cycles between focusable elements inside the dialog (focus trap)
- Escape: closes the dialog (native `cancel`); the consumer decides what that means for the session, and never treats it as an extension
- Enter: activates the focused button (native browser behaviour)

## Props

- `label`: string (optional) (default: —) — Accessible name, rendered as `aria-label`; or pass `aria-labelledby`
- `open`: boolean (default: false) — Shows the modal while true. Whenever the dialog closes itself (Escape, a `<form method="dialog">`, `close()`), `open` goes back to false and the app hears of it, so the next warning opens it again (P86-T3, all six libraries 2026-12-18): Svelte `bind:open` and `onclose`; React and Solid `onChange(false)`; Vue `v-model:open`; Angular `[(open)]`; Blazor `@bind-Open`. Follow it: an app that leaves its own value true has nothing to change when the next warning is due
- `dismissible`: boolean (default: true) -- when false, Escape does not close it, so the session is extended or ended with one of its buttons; an open popup inside always takes the first Escape (the Roadmaps audit, 2026-12-16)
- An empty `label` renders no `aria-label`; a dialog with neither `label` nor `aria-labelledby` warns in development. Rest props are spread last, so they override the component's attributes
- `children`: slot (required) (default: —) — The heading, warning, countdown and buttons
- `...restProps`: HTML attributes (default: —) — Spread onto the root `<dialog>`
- Closing (fixed): Escape closes the element and sets `open` back to false; nothing closes it on a timer. Before P86-T3, every library but Angular left `open` true, so on a shared workstation the next session warning never opened. The browser's `close` event comes late, so one that arrives after the next warning has opened is ignored
- Hearing of it: Angular reports it through `openChange` (`[(open)]`), since the dialog's own events do not reach the host element; Web Components does not close on Escape but sends `lily-cancel`, which the app closes it on.

## Native platform

- Decision: native
- Uses: <dialog> showModal() (always mounted, shown while open)
- Could use: command="close" on its buttons
- Notes: Always mounted, so it is the one dialog a consumer commandfor button could already target. P14-T4 (2026-10-30): showModal() in all nine libraries; React, Vue, Angular and Blazor gained the open prop and role="alertdialog" they lacked. Watch, not adopted (2026-11-21, P23-T10): the dialog closedby attribute ships in Chrome and Edge 134, Firefox 141 and Safari 27.3 (MDN browser-compat-data; webstatus.dev still says limited availability, with no Safari entry). Lily sets none, so a modal keeps the platform default, Escape only; do not pass closedby="any": this dialog asks for an answer, so a click outside must not dismiss it.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <dialog> element with class="timeout-dialog"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: `.timeout-dialog` in css-style-sheet-template.css
- [MDN dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog)
- [WAI-ARIA alertdialog role](https://www.w3.org/TR/wai-aria-1.2/#alertdialog)
