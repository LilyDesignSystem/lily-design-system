# DrillBackButton

## Metadata

- Component: drill-back-button
- PascalCase: DrillBackButton
- Description: a button that moves a drill navigation one level back
- Purpose: Returns to the level above.
- Status: experimental — added 2026-12-05; not yet exercised with a screen reader
- HTML tag: <button>
- CSS class: .drill-back-button
- Interactive: yes

## Key Behaviors

- Renders a `<button type="button">`, in a row of its own at the start of a deeper level
- Pressing it closes its level and any below, and returns focus to the button that opened it
- `hidden` in the top-level list, which has nothing above it
- Ships no CSS and no text; sliding is the theme's work

## ARIA

- `aria-label={label}` when given -- keep the visible words inside it (WCAG 2.5.3)

## Keyboard

- Enter / Space: go back (native button)

## Props

- `label`: string (optional) -- accessible name when the visible words do not say where it goes, such as "Back to all departments"
- `children`: slot (required) -- the visible words, usually the name of the level above
- `...restProps`: unknown -- additional attributes spread onto the `<button>`

## Acceptance Criteria

- [ ] Renders a `<button>` with class="drill-back-button"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- Without script (or before it runs) every level is shown, so no link is out of reach; the buttons do nothing.

## References

- Documentation: index.md
- CSS class: .drill-back-button in css-style-sheet-template.css
- WAI-ARIA disclosure navigation: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
