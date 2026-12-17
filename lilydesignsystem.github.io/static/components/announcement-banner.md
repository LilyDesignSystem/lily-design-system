# AnnouncementBanner

A persistent, page-level banner for service-wide messages — scheduled maintenance, public-interest news, regulatory notices — that every user should see while the message is active.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The component renders a `<div role="region">` so the banner is a labeled landmark in the page outline, named by the required `label` prop. Two optional behaviours layer on top:

- A close button is the consumer's: put a `<button>` inside the banner and remove the banner from the page when it is pressed; the consumer decides whether the dismissal is remembered (cookie, local storage, server flag).
- Pass `aria-live="polite"` (a rest prop) when the content changes while the page is open (e.g. an updated maintenance ETA), so screen readers announce it without interrupting the user.

Reach for `AnnouncementBanner` when the message is broad and persistent. Use `Alert` for status tied to a specific section or action, `Notification` / `Toast` for transient confirmations, and `PhaseBanner` specifically for alpha/beta service phase messaging.

## Implementation Notes

- Renders a `<div role="region">` with an `aria-label` so screen readers announce the banner as a labeled landmark
- Renders no close button; a dismissible banner puts its own `<button>` inside
- Accepts `children` slot for the announcement content (text, links, icons composed by the consumer)
- `aria-live="polite"`, passed as a rest prop, announces dynamic content changes
- Spreads `restProps` onto the root `<div>` for consumer customization

## Props

| Prop           | Type              | Default | Description                  |
| -------------- | ----------------- | ------- | ---------------------------- |
| `label`        | string (required) | —       | Accessible region label      |
| `children`     | slot (required)   | —       | Banner content               |
| `...restProps` | HTML attributes   | —       | Spread onto the root `<div>` |

## Usage

```svelte
<AnnouncementBanner label="Service announcement">
  <p>Maintenance is scheduled for Sunday between 2am and 4am.</p>
  <button
    type="button"
    onclick={hideBanner}>Hide this message</button
  >
</AnnouncementBanner>
```

## Keyboard Interactions

- None of its own; a close button the consumer puts inside is a native `<button>` (Tab to reach it, Enter or Space to press it)

## ARIA

- `role="region"` makes the banner a labeled landmark
- `aria-label` (from `label`) names the region
- `aria-live="polite"` (when the consumer passes it) announces content changes without interrupting the user
- A consumer's close button needs visible text, or an `aria-label`, that says what it closes

## When to Use

- Communicating service-wide messages such as scheduled maintenance, important news, or new feature launches
- Surfacing time-sensitive information that all users should see
- **Prominence:** Notices, rank 4: one site-wide banner at a time, for something that lasts days. See [the prominence scales](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/components/index.md#prominence-scales).

## When Not to Use

- Use `Alert` for in-flow status messages tied to a specific action or section
- Use `Notification` for transient toast-style messages
- Use `PhaseBanner` to indicate the development phase of a service
- Use `MedicalBanner` for clinical safety information

## Headless

This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.

## Styles

The component renders with `.announcement-banner` as the root class. No default styles are included.

## Related components

- `banner` — generic top-of-page banner
- `phase-banner` — service development phase indicator
- `alert` — in-flow status message
- `notification` — transient toast

## Known limitations

None known.

## References

- [WAI-ARIA region role](https://www.w3.org/TR/wai-aria-1.2/#region)
- [MDN aria-live](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-live)

---

Lily™ and Lily Design System™ are trademarks.
