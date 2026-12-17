# SuccessPanel

## Metadata

- Component: success-panel
- PascalCase: SuccessPanel
- Description: a panel confirming a task has been completed
- Purpose: Confirms in plain words that a task is done, as the main element of a confirmation page.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .success-panel
- Interactive: no

## Key Behaviors

- Renders a `<div role="status">` around its children, so completion is announced politely to assistive technology
- The consumer writes the heading (usually the page's `<h1>`), any reference number and the next steps inside it
- `label` sets `aria-label` on the panel
- Best placed at the top of the post-submission page, replacing the form
- Spreads `restProps` onto the root `<div>`

## ARIA

- `role="status"` exposes the panel as a polite live region, so the heading and body are announced when it renders
- The consumer chooses the heading level; confirmation pages usually make the panel's heading the page's `<h1>`

## Keyboard

- No keyboard interactions on the panel itself
- Focus is moved to the panel by the consumer when navigating to the confirmation page so screen readers announce it immediately

## Props

- `label`: string (default: —) — Accessible name of the panel
- `children`: slot (required) (default: —) — The heading, any reference and the next steps
- `...restProps`: HTML attributes (default: —) — Spread onto the root `<div>`

## Acceptance Criteria

- [ ] Renders <div> element with class="success-panel"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: `.success-panel` in css-style-sheet-template.css
- [GOV.UK Confirmation pages pattern](https://design-system.service.gov.uk/patterns/confirmation-pages/)
- [WAI-ARIA alert role](https://www.w3.org/TR/wai-aria-1.2/#alert)
