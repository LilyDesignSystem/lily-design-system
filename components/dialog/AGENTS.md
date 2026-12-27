# Dialog

## Metadata

- Component: dialog
- PascalCase: Dialog
- Description: a modal or non-modal dialog window
- Purpose: Interrupts with a window that asks for the user's attention and input, with the page behind it inert while it is open and focus returning to where it was opened.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <dialog>
- CSS class: .dialog
- Interactive: yes

## Key Behaviors

- Renders a native `<dialog>` element conditionally via conditional rendering
- Supports two-way binding on the `open` prop with the parent
- A modal dialog (`modal`, the default) is opened with `.showModal()`, so the browser makes the page behind it inert, traps focus inside, and gives focus back to the opener when it closes; a non-modal one (`modal={false}`) is shown with the `open` attribute. Where `showModal` does not exist (jsdom) it falls back to the `open` attribute, and the catalogs make the page behind inert themselves (Svelte P96-T22; React, Vue, Solid, Angular, Web Components, Blazor and Alpine P96-T31; HTML's drawer, sheet and slide-out-drawer not yet; Nunjucks never falls back): every element beside the path from `<body>` to an open modal gets `inert` and `aria-hidden="true"`, each element's own values are recorded once, and they come back only after the last such modal closes, whatever order the modals close in (P96-T22). The native `cancel` and `close` events (Escape, `<form method="dialog">`) set `open` to false; a `close` event from a dialog already taken out of the page (replaced, or its block ended) is ignored, so it cannot close a dialog opened in its place. Changing the accessible name, or any other attribute, keeps the same open dialog (P85-T19)
- Opening a non-modal dialog from the component moves focus into it (an `autofocus` element, else the first focusable one, else the dialog), so Escape and Tab work at once. Nunjucks renders a non-modal `open` dialog in place on page load and takes no focus; the HTML snippet leaves opening, and so focus, to the consumer's `show()`; the Alpine dialog is always modal
- `tabindex="-1"` is set on the dialog to ensure it can receive focus and keyboard events
- Escape key handler sets `open` to false and prevents default browser behavior
- The `modal` prop controls whether `aria-modal` is set (defaults to true)
- When `modal` is false, `aria-modal` is omitted entirely (set to `undefined`)
- Accepts a `children` slot for dialog content including buttons, forms, or text
- Spreads `restProps` onto the `<dialog>` element for consumer customization

## ARIA

- `role="dialog"` -- provided natively by the `<dialog>` element
- `aria-label="{label}"` -- provides an accessible name for the dialog; omitted when `label` is empty, so `aria-labelledby` pointing at a visible heading names it
- `aria-modal="true"` -- present when the `modal` prop is true, indicating the dialog traps focus and blocks background interaction
- `tabindex="-1"` -- allows the dialog element itself to receive focus for keyboard event handling

## Keyboard

- Escape: closes the dialog by setting `open` to false (not when `dismissible` is false), unless something inside already handled it (`defaultPrevented`) — except while a popup inside it (a `popover="auto"` such as a dropdown menu or popover) is open: the browser closes the popup on that Escape and the modal stays open, so a second Escape closes it (tasks.md P76-T4, P76-T4a; every catalog)
- Focus on close (tasks.md P75-T2): Escape, a close control or a choice, and script return focus to the trigger; a press outside a modal dialog leaves it open with focus inside, unless `closeOnBackdrop` is set, when it closes and focus returns to the trigger. Focus returns only when it was inside the dialog that closed: closing a dialog beneath another one leaves focus in the dialog on top (P85-T19). The table is in `components/popover/spec/index.md`.

## Props

- `open`: boolean (default: false) -- whether the dialog is visible; bindable
- `label`: string -- accessible name for the dialog; required unless `aria-labelledby` names it from a visible heading inside it (an empty `label` renders no `aria-label`; Svelte, P85-T19; other catalogs P85-T20)
- `modal`: boolean (default: true) -- whether the dialog behaves as a modal
- `dismissible`: boolean (default: true) -- when false, Escape and the native `cancel` request leave the dialog open, for a mandatory action such as a refresh or sign-in; the caller closes it by setting `open` to false. A browser may still close a modal on a second Escape with no user activation between, and `close` then sets `open` to false (all ten catalogs, P85-T19 and P85-T20: `dismissible={false}` in the component catalogs, `data-dismissible="false"` in HTML and Nunjucks, `lilyDialog(open, false)` in Alpine.js)
- `initialFocus`: element or function returning one (optional) -- where focus goes on opening, instead of the first element that can take focus (the Roadmaps audit, 2026-12-16)
- `returnFocus`: element or function returning one (optional) -- where focus goes on closing, instead of the opener; an opener re-rendered while open is found again by its id
- `closeOnBackdrop`: boolean (default: false) -- when true, a click on the backdrop of a modal closes it and sets `open` to false, as Escape does (not when `dismissible` is false). The press must start on the backdrop too, so a text selection dragged out of the dialog does not close it. Off by default, so a stray click does not lose what the person typed (tasks.md P85-T16). Every web catalog has it: a prop or property, `CloseOnBackdrop` in Blazor, and `data-close-on-backdrop` in HTML, Nunjucks and Alpine.js
- Initial focus skips disabled elements and anything hidden, inert or in a closed `<details>` (its summary excepted), and is moved in by script wherever `showModal` is missing
- `children`: slot (required) -- dialog body content
- Closing (fixed): Escape closes it and sets `open` to false, unless something inside already handled the key; a backdrop click closes it only with `closeOnBackdrop`.

## Styles

The headless component ships no CSS. A Lily reference theme exposes these variables on the base `.dialog`; related
dialog variants retain their own frame rules.

| Variable                      | Default                 |
| ----------------------------- | ----------------------- |
| `--lily-dialog-background`    | `var(--lily-surface)`   |
| `--lily-dialog-color`         | `var(--lily-text)`      |
| `--lily-dialog-border-color`  | `var(--lily-border)`    |
| `--lily-dialog-border-radius` | `var(--lily-radius-lg)` |

Motion (tasks.md P96-T7): the themes' shared "Component motion" section fades an opened `<dialog>` in over
`--lily-duration-dialog` (the base step, 200ms) and closes it at once. Under `prefers-reduced-motion: reduce` or
`data-motion="reduce"` the duration is 0s and a fade already running is cancelled, so the dialog is never left invisible.

## Native platform

- Decision: native
- Uses: <dialog> showModal() (modal) or open attribute (non-modal) via modal.ts
- Could use: command="show-modal"/"close" on consumer buttons
- Notes: Same as alert-dialog. The open prop stays the source of truth, so a commandfor trigger would need the dialog always mounted. P14-T4 (2026-10-30): all nine libraries now open it with showModal(); Angular keeps the <dialog> always mounted and shows it while open (a ModalDialog directive), Blazor through Drawer.razor.js (ModalDialogBase). Watch, not adopted (2026-11-21, P23-T10): the dialog closedby attribute ships in Chrome and Edge 134, Firefox 141 and Safari 27.3 (MDN browser-compat-data; webstatus.dev still says limited availability, with no Safari entry). Lily sets none, so a modal keeps the platform default, Escape only; an adopter who wants light dismiss can pass closedby="any" through the rest props.
- Tab at the ends (decided 2026-12-16, tasks.md P87-T14): Lily keeps the browser's behaviour and wraps nothing in script. In a `showModal()` dialog, Tab past the last control or Shift+Tab before the first moves focus to the browser's own toolbar, then back into the dialog; the page behind is inert and never takes focus, so WCAG 2.1.2 and 2.4.3 are met and the browser stays reachable by keyboard. While focus is in the toolbar, `document.activeElement` is `body`: that is not focus escaping to the page. A script trap would contradict "native platform before hand-rolled script" (AGENTS/headless.md) and would need its own tab-order logic in all ten catalogs.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <dialog> element with class="dialog"
- [ ] Has aria-label attribute
- [ ] Has role="dialog"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .dialog in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/dialog.html
- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
- WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog
