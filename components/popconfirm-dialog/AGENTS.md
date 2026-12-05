# PopconfirmDialog

## Metadata

- Component: popconfirm-dialog
- PascalCase: PopconfirmDialog
- Description: a popover dialog with confirm and cancel buttons
- Purpose: Asks for confirmation beside the control that was used, without covering the page. Use a modal dialog for serious, irreversible actions.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .popconfirm-dialog
- Interactive: yes

## Key Behaviors

- Renders <div class="popconfirm-dialog" role="alertdialog" aria-modal="false">
- title prop is REQUIRED and rendered inside <h2 class="popconfirm-dialog-title">
- Optional description renders inside <p class="popconfirm-dialog-description">
- aria-labelledby references the title id; aria-describedby references the description id (when present)
- confirmLabel and cancelLabel props are REQUIRED
- Buttons: <button class="popconfirm-dialog-cancel" type="button"> and <button class="popconfirm-dialog-confirm" type="button">
- The container is `popover="manual"`, shown while `open` (the hidden attribute where the Popover API is missing)

## ARIA

- role="alertdialog"
- aria-modal="false"
- aria-labelledby references title id
- aria-describedby references description id (only when description present)

## Keyboard

- Tab / Shift+Tab: Move focus between buttons
- Enter / Space: Activate focused button
- Escape: Consumer closes and triggers cancel

## Props

- `open`: boolean (default: false)
- `title`: string (REQUIRED)
- `description`: string (optional)
- `confirmLabel`: string (REQUIRED)
- `cancelLabel`: string (REQUIRED)
- `onconfirm` / `onConfirm`: callback (optional)
- `oncancel` / `onCancel`: callback (optional)
- `...restProps`: any additional HTML attributes
- Closing (fixed): the component never closes itself: its buttons call `onconfirm` and `oncancel`, and the consumer sets `open`. Escape is not handled.

## Native platform

- Decision: native
- Uses: div role="alertdialog" aria-modal="false" popover="manual" shown from the open state
- Could use: CSS anchor positioning to the trigger (consumer sets position-anchor)
- Notes: P16-T4 (2026-10-31): in Svelte, React, Vue, HTML, Alpine and Web Components, and Angular and Blazor, always rendered with popover="manual". Nunjucks keeps the hidden attribute: its macros render the state on the server and have no script to call showPopover(), and a manual popover cannot be open in server-rendered HTML. Always rendered with popover="manual" and opened by the state through Popover/popover.ts, with the hidden attribute where the Popover API is missing (jsdom, older engines). Top layer removes z-index and overflow clipping; Escape and light dismiss stay the consumer's. A confirmation that must block should use alert-dialog instead; this one stays non-modal. Watch, not adopted (2026-11-21, P23-T10): the dialog closedby attribute ships in Chrome and Edge 134, Firefox 141 and Safari 27.3 (MDN browser-compat-data; webstatus.dev still says limited availability, with no Safari entry). Lily sets none, so a modal keeps the platform default, Escape only; do not pass closedby="any": this dialog asks for an answer, so a click outside must not dismiss it.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <div class="popconfirm-dialog"> with role="alertdialog" and aria-modal="false"
- [ ] title renders as <h2> with class="popconfirm-dialog-title" and a stable id
- [ ] description renders as <p> with class="popconfirm-dialog-description" and id (when provided)
- [ ] aria-labelledby references the title id
- [ ] aria-describedby references the description id only when description is provided
- [ ] Cancel and confirm buttons have correct classes, type="button", and labels
- [ ] Container is hidden when open is false
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .popconfirm-dialog in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/popconfirm-dialog.html
- WAI-ARIA Alert Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/
- Ant Design Popconfirm: https://ant.design/components/popconfirm
