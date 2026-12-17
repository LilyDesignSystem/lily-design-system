# PhaseBanner

## Metadata

- Component: phase-banner
- PascalCase: PhaseBanner
- Description: a banner showing service development phase and inviting feedback
- Purpose: States the service's phase, such as beta, at the top of the page and tells the reader what that means for them and where to send feedback.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .phase-banner
- Interactive: no

## Key Behaviors

- Renders a `<div>` around its children: the consumer writes the phase tag (e.g. a `<strong>` reading "Alpha" or "Beta"), the text and the feedback link
- Renders no role by default — the banner is meta-information about the service, not a landmark
- Spreads `restProps` onto the root `<div>` for consumer customization

## ARIA

- With a `label`, the root is `role="group"`, because a plain `<div>` cannot be named
- Native semantics — no special ARIA needed
- Consumers may add `role="region"` + `aria-label` if they treat this banner as a landmark

## Keyboard

- Native anchor keyboard behaviour applies for any feedback link inside the banner

## Props

- `label`: string (default: —) — Accessible name; with it the root is `role="group"`
- `children`: slot (required) (default: —) — Descriptive text and feedback link
- `...restProps`: HTML attributes (default: —) — Spread onto the root `<div>`

## Acceptance Criteria

- [ ] Renders <div> element with class="phase-banner"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: `.phase-banner` in css-style-sheet-template.css
- [GOV.UK Phase banners pattern](https://design-system.service.gov.uk/components/phase-banner/)

## Styles

- The themes draw a phase banner neutral (the Roadmaps audit, 2026-12-16): no warning rail or tint, a rule beneath; the phase tag inside carries the meaning.
