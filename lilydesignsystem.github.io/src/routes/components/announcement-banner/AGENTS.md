# AnnouncementBanner

## Metadata

- Component: announcement-banner
- PascalCase: AnnouncementBanner
- Description: a banner highlighting important messages for all users
- Purpose: Announces something site-wide at the top of the page, such as an event or a closure, in a labelled region that a screen reader can find and that can be announced when it changes.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .announcement-banner
- Interactive: no

## Key Behaviors

- Renders a `<div role="region">` with an `aria-label` so screen readers announce the banner as a labeled landmark
- Renders no close button; a dismissible banner puts its own `<button>` inside
- Accepts `children` slot for the announcement content (text, links, icons composed by the consumer)
- `aria-live="polite"`, passed as a rest prop, announces dynamic content changes
- Spreads `restProps` onto the root `<div>` for consumer customization

## ARIA

- `role="region"` makes the banner a labeled landmark
- `aria-label` (from `label`) names the region
- `aria-live="polite"` (when the consumer passes it) announces content changes without interrupting the user
- A consumer's close button needs visible text, or an `aria-label`, that says what it closes

## Keyboard

- None of its own; a close button the consumer puts inside is a native `<button>` (Tab to reach it, Enter or Space to press it)

## Props

- `label`: string (required) (default: —) — Accessible region label
- `children`: slot (required) (default: —) — Banner content
- `...restProps`: HTML attributes (default: —) — Spread onto the root `<div>`
- Closing (fixed): the component renders no dismiss button and closes nothing; the consumer's own button removes the banner (tasks.md P65-T30).

## Acceptance Criteria

- [ ] Renders <div> element with class="announcement-banner"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: `.announcement-banner` in css-style-sheet-template.css
- [WAI-ARIA region role](https://www.w3.org/TR/wai-aria-1.2/#region)
- [MDN aria-live](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-live)
