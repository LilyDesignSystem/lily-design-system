# FileDialog

## Metadata

- Component: file-dialog
- PascalCase: FileDialog
- Description: a dialog for browsing and selecting files
- Purpose: Opens a modal for choosing, opening or saving files. Use file upload for a single field in a form.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <dialog>
- CSS class: .file-dialog
- Interactive: yes

## Key Behaviors

- Opened with `.showModal()` (always modal): the page behind is inert, focus is trapped and returns to the opener on close; the native `cancel` and `close` events set `open` to false
- Conditionally renders a `<dialog open>` element only when `open` is true
- Supports two-way binding on the `open` prop for two-way state binding
- Uses the native `<dialog>` HTML element with the `open` attribute
- Sets `tabindex="-1"` to allow the dialog to receive focus programmatically
- Escape key handler sets `open` to `false`
- Spreads `restProps` onto the `<dialog>` for consumer customization

## ARIA

- `aria-label={label}` -- provides an accessible name for the dialog
- `aria-modal="true"` -- opened with `showModal()`
- Native `<dialog>` element -- provides implicit `role="dialog"` semantics

## Keyboard

- Escape: closes the dialog by setting `open` to `false` — except while a popup inside it (a `popover="auto"` such as a dropdown menu or popover) is open: the browser closes the popup on that Escape and the modal stays open, so a second Escape closes it (tasks.md P76-T4; Svelte, React, Vue, Solid, Angular and Web Components so far; Blazor, Nunjucks, HTML and Alpine are P76-T4a)

## Props

- `label`: string (required) -- accessible name for the dialog, applied as `aria-label`
- `open`: boolean (default: false) -- whether the dialog is visible, two-way bindable via `open`
- `children`: slot (required) -- dialog content
- Closing (fixed): Escape closes it and sets `open` to false; a click outside does not.

## Native platform

- Decision: native
- Uses: <dialog> showModal() via modal.ts
- Could use: command="show-modal"/"close"
- Notes: As dialog. P14-T4 (2026-10-30): showModal() in all nine libraries; the Angular and Blazor stubs were ported from Svelte. Watch, not adopted (2026-11-21, P23-T10): the dialog closedby attribute ships in Chrome and Edge 134, Firefox 141 and Safari 27.3 (MDN browser-compat-data; webstatus.dev still says limited availability, with no Safari entry). Lily sets none, so a modal keeps the platform default, Escape only; an adopter who wants light dismiss can pass closedby="any" through the rest props.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <dialog> element with class="file-dialog"
- [ ] Has aria-label attribute
- [ ] Has role="dialog"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .file-dialog in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/file-dialog.html
- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
