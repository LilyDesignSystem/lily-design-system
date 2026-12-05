# RailLink

## Metadata

- Component: rail-link
- PascalCase: RailLink
- Description: a link in a navigation rail: an icon or initials with its label, one native link in both states
- Purpose: One destination in a rail-nav, keeping its full name whether the label is shown or only its icon.
- Status: experimental — added 2026-12-05; not yet exercised with a screen reader
- HTML tag: <a>
- CSS class: .rail-link
- Interactive: yes

## Key Behaviors

- Renders one native `<a href>`, the same element expanded and compact, so opening in a new tab, copying the address and every other link behaviour stay the browser's
- Holds a `rail-link-icon` (the icon, or else `initials`) and a `rail-link-label`; the theme hides the label visually while compact, never with `display: none`
- Inside a compact `rail-nav`, reveals the label beside it on hover and keyboard focus (a sibling `rail-link-tooltip`); expanded, or outside a rail, it reveals nothing

## ARIA

- The link's name is the label, in both states
- `aria-current="page"` when `current`
- The icon and the revealed copy are `aria-hidden="true"`

## Keyboard

- Tab / Shift+Tab: move to the link
- Enter: follow it
- Escape: hide a revealed label, without closing a surrounding dialog or drawer

## Props

- `href`: string (required) -- where the link goes
- `label`: string (required) -- the destination's full name
- `initials`: string (optional) -- shown as the icon without one, decorative
- `current`: boolean (default: false) -- this is the current page
- `icon`: slot (optional) -- decorative. Web Components: the element's children. Nunjucks: `iconHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<a>`. Angular: `target` and `rel`
- Closing (fixed): Escape, or the pointer and focus leaving, hides a revealed label
- Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed

## Native platform

- Decision: native
- Uses: a href; the revealed label is a popover="manual" element
- Could use: popover="hint" and interestfor later; CSS anchor positioning for placement
- Notes: P67-T3 (2026-12-05): the reveal is shared/tooltip-trigger.ts.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders a `<a>` with class="rail-link"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- Renders two elements, the link and its hidden revealed label, so put each in its own list item.

### Disabled links and link look-alikes

A link has no disabled state: the `disabled` attribute has no effect. Prefer not rendering an unavailable destination. When it must remain visible, set `aria-disabled="true"`, omit `href` (or guard every pointer and keyboard activation if the URL must remain), and use `tabindex="-1"` so it is not a misleading tab stop.

## References

- Documentation: index.md
- CSS class: .rail-link in css-style-sheet-template.css
- Components: rail-nav, tooltip
