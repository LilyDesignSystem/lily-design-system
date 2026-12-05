# DrillListItem

## Metadata

- Component: drill-list-item
- PascalCase: DrillListItem
- Description: one row of a drill list, holding a link, or a drill button and the list it opens
- Purpose: Holds one row of a level: a link, a back button, or a button with the list it opens.
- Status: experimental — added 2026-12-05; not yet exercised with a screen reader
- HTML tag: <li>
- CSS class: .drill-list-item
- Interactive: no

## Key Behaviors

- Renders an `<li>`
- `value` names the row in `drill-nav`'s `path`; without one an id is generated, which is enough unless the consumer reads or sets `path`
- `data-open` while its list is on the open path; `hidden` while another row of the same list is open
- Ships no CSS and no text; sliding is the theme's work

## ARIA

- None of its own

## Keyboard

- None of its own

## Props

- `value`: string (optional) -- the row's name in `path`
- `children`: slot (required) -- a link, a `drill-back-button`, or a `drill-button` followed by a `drill-list`
- `...restProps`: unknown -- additional attributes spread onto the `<li>`

## Acceptance Criteria

- [ ] Renders a `<li>` with class="drill-list-item"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown, so no link is out of reach; the buttons do nothing.

## References

- Documentation: index.md
- CSS class: .drill-list-item in css-style-sheet-template.css
- WAI-ARIA disclosure navigation: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
