# DrillButton

## Metadata

- Component: drill-button
- PascalCase: DrillButton
- Description: a button that moves a drill navigation one level deeper
- Purpose: Opens the level below its row.
- Status: experimental — added 2026-12-05; not yet exercised with a screen reader
- HTML tag: <button>
- CSS class: .drill-button
- Interactive: yes

## Key Behaviors

- Renders a `<button type="button">`; its row's `drill-list` is what it opens
- Pressing it adds its row to `path` and moves focus into that list
- `hidden` while its level is open: the way back is the `drill-back-button`
- Ships no CSS and no text; sliding is the theme's work

## ARIA

- `aria-expanded` -- whether its list is open
- `aria-controls` -- the id of its list

## Keyboard

- Enter / Space: open the level (native button)

## Props

- `children`: slot (required) -- the visible name, the consumer's words
- `...restProps`: unknown -- additional attributes spread onto the `<button>`

## Acceptance Criteria

- [ ] Renders a `<button>` with class="drill-button"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown, so no link is out of reach; the buttons do nothing.

## References

- Documentation: index.md
- CSS class: .drill-button in css-style-sheet-template.css
- WAI-ARIA disclosure navigation: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
