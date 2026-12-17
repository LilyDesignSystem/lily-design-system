# PhaseBanner

A small banner that signals a service is in alpha or beta and points to a feedback link, setting honest expectations for early users that the service is still changing.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The pattern was popularised by GOV.UK to flag that a service is being iterated on, so users know that things may move and that their feedback is wanted. The component is intentionally lightweight: a phase tag rendered as a `<strong>` next to short descriptive text supplied by the consumer (typically containing a feedback link). It has no `role="alert"` semantics — phase status is meta-information about the service, not an interruption — but consumers can promote it to a landmark by adding `role="region"` + `aria-label` if their layout calls for it.

For service-wide announcements that aren't about development phase, use `AnnouncementBanner`. For ad-hoc top-of-page banners, use `Banner`.

## Implementation Notes

- Renders a `<div>` around its children: the consumer writes the phase tag (e.g. a `<strong>` reading "Alpha" or "Beta"), the text and the feedback link
- Renders no role by default — the banner is meta-information about the service, not a landmark
- Spreads `restProps` onto the root `<div>` for consumer customization

## Props

| Prop           | Type            | Default | Description                                                     |
| -------------- | --------------- | ------- | --------------------------------------------------------------- |
| `label`        | string          | —       | Accessible name; with it the root is `role="group"`             |
| `children`     | slot (required) | —       | The phase tag ("Alpha", "Beta"), the text and the feedback link |
| `...restProps` | HTML attributes | —       | Spread onto the root `<div>`                                    |

## Usage

```html
<PhaseBanner>
  <strong class="tag">Beta</strong>
  This is a new service – your <a href="/feedback">feedback</a> will help us improve it.
</PhaseBanner>
```

## Keyboard Interactions

- Native anchor keyboard behaviour applies for any feedback link inside the banner

## ARIA

- With a `label`, the root is `role="group"`, because a plain `<div>` cannot be named
- Native semantics — no special ARIA needed
- Consumers may add `role="region"` + `aria-label` if they treat this banner as a landmark

## When to Use

- Indicating that a service is in alpha or beta and inviting feedback from early users
- Communicating that a service is iterating quickly and may change
- **Prominence:** Notices, rank 5: a standing fact about the service, one at the top of the page. See [the prominence scales](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/components/index.md#prominence-scales).

## When Not to Use

- Use `AnnouncementBanner` for service-wide messages unrelated to development phase
- Use `Banner` for general-purpose top-of-page banners

## Headless

This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.

## Styles

The component renders with `.phase-banner` as the root class. No default styles are included.

## Related components

- `announcement-banner` — service-wide messages
- `banner` — generic top banner
- `status-tag` — single-element status indicator

## Known limitations

None known.

## References

- [GOV.UK Phase banners pattern](https://design-system.service.gov.uk/components/phase-banner/)

---

Lily™ and Lily Design System™ are trademarks.
