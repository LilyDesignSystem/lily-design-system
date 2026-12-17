# SharePage

## Metadata

- Component: share-page
- PascalCase: SharePage
- Description: a component for sharing the page on social media
- Purpose: Offers ways to share a page, such as email, copy link and a social network.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .share-page
- Interactive: yes

## Key Behaviors

- Renders a `<div role="group">` named by `label` around the consumer's share links and buttons
- The consumer chooses the services and writes each share URL or copy handler; the component calls no API (for one share icon with the native share sheet, use the `share-picker` helper)
- Spreads `restProps` onto the root `<div>`

## ARIA

- Wrapper has `role="group"` with `aria-label` so the share controls are announced as a related set
- Each share control has its own `aria-label` (e.g. "Share on email")
- The copy-link button announces success via a transient `aria-live="polite"` region

## Keyboard

- Tab cycles through each share control
- Enter or Space activates the focused control (native button behaviour)

## Props

- `label`: string (required) (default: —) — Accessible label for the share group (e.g. "Share this page")
- `children`: slot (required) (default: —) — The share links and buttons
- `...restProps`: HTML attributes (default: —) — Spread onto the root `<div>`

## Acceptance Criteria

- [ ] Renders <div> element with class="share-page"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: `.share-page` in css-style-sheet-template.css
- [MDN Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API)
- [MDN Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Share_API)
