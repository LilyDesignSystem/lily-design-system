# SuccessPanel

The dominant element on a confirmation page — a prominent panel that says, in plain language, that a multi-step task has finished, and (optionally) shows a reference number and what happens next.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The component is a `<div role="status">` around what the consumer writes inside it: the heading (normally the page's `<h1>`, since the confirmation panel is the page's main content), the confirmation reference, what to expect next, links to related services and contact details. `role="status"` is a polite live region, so a panel inserted into the page after a submission is announced; on a page that loads with the panel, move focus to its heading.

This is heavier than `Alert` (which is for inline status inside a longer page) and `Notification` / `Toast` (which are transient). Reach for `SuccessPanel` only at the end of a discrete task — form submission, payment, booking, account creation — when the page changes role from "perform task" to "confirm task complete".

## Implementation Notes

- Renders a `<div role="status">` around its children, so completion is announced politely to assistive technology
- The consumer writes the heading (usually the page's `<h1>`), any reference number and the next steps inside it
- `label` sets `aria-label` on the panel
- Best placed at the top of the post-submission page, replacing the form
- Spreads `restProps` onto the root `<div>`

## Props

| Prop           | Type            | Default | Description                                   |
| -------------- | --------------- | ------- | --------------------------------------------- |
| `label`        | string          | —       | Accessible name of the panel                  |
| `children`     | slot (required) | —       | The heading, any reference and the next steps |
| `...restProps` | HTML attributes | —       | Spread onto the root `<div>`                  |

## Usage

```html
<SuccessPanel>
  <h1>Application complete</h1>
  <p>Your reference number is <strong>HDJ2123F</strong>.</p>
  <p>We have sent you a confirmation email.</p>
</SuccessPanel>
```

## Keyboard Interactions

- No keyboard interactions on the panel itself
- Focus is moved to the panel by the consumer when navigating to the confirmation page so screen readers announce it immediately

## ARIA

- `role="status"` exposes the panel as a polite live region, so the heading and body are announced when it renders
- The consumer chooses the heading level; confirmation pages usually make the panel's heading the page's `<h1>`

## When to Use

- Confirming completion of a multi-step transaction (form submission, payment, booking)
- Communicating that a destructive or irreversible action succeeded

## When Not to Use

- Use `Alert` for inline success messages within a longer page
- Use `Notification` or `Toast` for transient confirmations
- Use `Banner` for non-task-confirmation announcements

## Headless

This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.

## Styles

The component renders with `.success-panel` as the root class. No default styles are included.

## Related components

- `alert` — inline status messaging
- `notification` — transient confirmation
- `info-state` — empty/error/info state composition

## Known limitations

None known.

## References

- [GOV.UK Confirmation pages pattern](https://design-system.service.gov.uk/patterns/confirmation-pages/)
- [WAI-ARIA alert role](https://www.w3.org/TR/wai-aria-1.2/#alert)

---

Lily™ and Lily Design System™ are trademarks.
