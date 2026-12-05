# DrillList

## Metadata

- Component: drill-list
- PascalCase: DrillList
- Description: one level of a drill navigation, as an ordered list
- Purpose: Holds the rows of one level of a drill navigation.
- Status: experimental — added 2026-12-05; not yet exercised with a screen reader
- HTML tag: <ol>
- CSS class: .drill-list
- Interactive: no

## Key Behaviors

- Renders an `<ol>`; its children are `drill-list-item`s
- The top-level list is always rendered visible; a list inside a `drill-list-item` is `hidden` until that row is open
- `data-current` marks the one level shown
- Ships no CSS and no text; sliding is the theme's work

## ARIA

- `aria-label={label}` when given -- names a deeper level
- `id` -- generated for a nested list, so its `drill-button` can point at it with `aria-controls`

## Keyboard

- None of its own

## Props

- `label`: string (optional) -- accessible name of this level
- `children`: slot (required) -- the rows
- `...restProps`: unknown -- additional attributes spread onto the `<ol>`

## Acceptance Criteria

- [ ] Renders a `<ol>` with class="drill-list"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown, so no link is out of reach; the buttons do nothing.

## References

- Documentation: index.md
- CSS class: .drill-list in css-style-sheet-template.css
- WAI-ARIA disclosure navigation: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
