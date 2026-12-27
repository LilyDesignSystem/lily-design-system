# AlertDialog

## Metadata

- Component: alert-dialog
- PascalCase: AlertDialog
- Description: a modal dialog for urgent messages requiring user acknowledgment
- Purpose: Interrupts to tell the user something that needs an answer before they continue, such as a destructive confirmation, with the safest answer easy to reach.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <dialog>
- CSS class: .alert-dialog
- Interactive: yes

## Key Behaviors

- Opened with `.showModal()` (always modal): the page behind is inert, focus is trapped and returns to the opener on close; the native `cancel` and `close` events set `open` to false
- Uses native HTML `<dialog>` element with the `open` attribute for visibility
- `role="alertdialog"` distinguishes from regular dialogs -- indicates critical content requiring acknowledgment
- two-way binding on the `open` prop for dialog visibility
- Conditionally rendered with conditional rendering to remove from DOM when closed
- `aria-modal="true"` signals modal behavior to assistive technologies
- Title rendered in a `<p><strong>` element, referenced by `aria-labelledby`
- Description rendered in a `<p>` element, referenced by `aria-describedby` when present
- Sub-classes (stable hooks, tasks.md P85-T26): `alert-dialog-content` on the wrapping `<div>`, `alert-dialog-title` on the title `<p>`, `alert-dialog-description` on the description `<p>`. Style these, never the bare `strong`, `p` or `div`. In HTML, Nunjucks and Alpine.js the dialog's contents are your markup: write the classes yourself.
- Consumers are responsible for focus trapping and Escape key handling

## ARIA

- `role="alertdialog"`
- `aria-modal="true"`
- `aria-labelledby` references the title element
- `aria-describedby` references the description element (when present)

## Keyboard

- Escape: closes the dialog. It opens with `showModal()`, so the browser fires `cancel` and the component sets `open` to false.
- Tab: stays inside the dialog; the browser keeps it there while the dialog is modal.

## Props

- `open`: boolean (default: false, bindable) -- whether the dialog is visible
- `title`: string (required) -- dialog heading, referenced by aria-labelledby
- `description`: string (optional) -- dialog message, referenced by aria-describedby
- `headingLevel`: 1 to 6 (optional) -- render the title as that heading (`<h2>` for 2) instead of a `<p>`, keeping its class and id (the Roadmaps audit, 2026-12-16)
- `dismissible`: boolean (default: true) -- when false, Escape and the native `cancel` request leave it open, so the decision is made with one of its buttons; an open popup inside always takes the first Escape
- `initialFocus`: element or function returning one (optional) -- where focus goes on opening; for a destructive action, the least destructive button (WAI-ARIA APG)
- `returnFocus`: element or function returning one (optional) -- where focus goes on closing, instead of the opener; an opener re-rendered while open is found again by its id
- `children`: slot -- action buttons and additional content
- `...restProps`: Any additional HTML attributes
- Closing (fixed): Escape closes it and sets `open` to false; a click outside does not.

## Native platform

- Decision: native
- Uses: <dialog> showModal() via Dialog/modal.ts
- Could use: command="show-modal"/"close" on consumer buttons
- Notes: Top layer, inert background, focus trap and focus return come from the browser. commandfor cannot target it from outside today because the <dialog> is only mounted while open is true. P14-T4 (2026-10-30): showModal() in all nine libraries; the Angular and Blazor stubs (label, no alertdialog contract) were ported from Svelte. Watch, not adopted (2026-11-21, P23-T10): the dialog closedby attribute ships in Chrome and Edge 134, Firefox 141 and Safari 27.3 (MDN browser-compat-data; webstatus.dev still says limited availability, with no Safari entry). Lily sets none, so a modal keeps the platform default, Escape only; do not pass closedby="any": this dialog asks for an answer, so a click outside must not dismiss it.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <dialog> element with class="alert-dialog"
- [ ] Has aria-label attribute
- [ ] Has role="alertdialog"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .alert-dialog in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/alert-dialog.html
- WAI-ARIA alertdialog role: https://www.w3.org/TR/wai-aria-1.2/#alertdialog
- WAI-ARIA Alert and Message Dialogs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/
